# app/services/advertisement_service.py
from datetime import datetime
import requests
import logging
from flask import current_app
from app.models.advertisment_model import Advertisement, AdvertisementFile
from app.models.order_model import Order
from app.models.user_model import User
from app.extensions import db

logger = logging.getLogger(__name__)


def get_advertisement_by_id(adv_id):
    return Advertisement.query.get(adv_id)


def get_advertisements_by_order(order_id):
    return Advertisement.query.filter_by(order_id=order_id).order_by(Advertisement.version_number).all()


def get_advertisements_by_artist(artist_id):
    return Advertisement.query.filter_by(artist_id=artist_id).order_by(Advertisement.created_at.desc()).all()


def create_advertisement(order_id, artist_id, data):
    """
    Create a new advertisement version for an order
    """
    order = Order.query.get_or_404(order_id)
    artist = User.query.get_or_404(artist_id)

    if artist.role not in ['artist', 'admin']:
        raise ValueError("Assigned user is not an artist or admin")

    if order.assigned_artist_id != artist_id and artist.role != 'admin':
        raise ValueError("Artist is not assigned to this order")

    # Determine next version number
    latest = Advertisement.query.filter_by(order_id=order_id).order_by(Advertisement.version_number.desc()).first()
    next_version = (latest.version_number + 1) if latest else 1

    advertisement = Advertisement(
        order_id=order_id,
        artist_id=artist_id,
        version_number=next_version,
        title=data.get('title'),
        description=data.get('description'),
        status='draft'
    )

    db.session.add(advertisement)
    db.session.flush()

    # Handle file uploads
    file_urls = data.get('file_urls', [])
    primary_set = False
    for idx, url in enumerate(file_urls):
        if not url.strip():
            continue
        file_name = url.split('/')[-1].split('?')[0]  # Clean filename
        is_primary = (idx == 0) and not primary_set

        adv_file = AdvertisementFile(
            advertisement_id=advertisement.id,
            file_name=file_name,
            storage_url=url,
            storage_key=file_name,
            is_primary=is_primary
        )
        if is_primary:
            primary_set = True

        db.session.add(adv_file)

    order.current_version = next_version
    db.session.commit()
    return advertisement


def update_advertisement_details(adv_id, artist_id, data):
    """
    Update an existing advertisement (only in draft status)
    """
    adv = get_advertisement_by_id(adv_id)
    if not adv:
        raise ValueError("Advertisement not found")

    user = User.query.get(artist_id)
    if adv.artist_id != artist_id and user.role != 'admin':
        raise ValueError("Not authorized to update this advertisement")

    if adv.status != 'draft':
        raise ValueError("Only draft advertisements can be updated")

    # Update basic fields
    if 'title' in data:
        adv.title = data['title']
    if 'description' in data:
        adv.description = data['description']

    # Handle file updates if provided
    if 'file_urls' in data:
        # Remove existing files
        AdvertisementFile.query.filter_by(advertisement_id=adv_id).delete()
        
        # Add new files
        file_urls = data.get('file_urls', [])
        primary_set = False
        for idx, url in enumerate(file_urls):
            if not url.strip():
                continue
            file_name = url.split('/')[-1].split('?')[0]  # Clean filename
            is_primary = (idx == 0) and not primary_set

            adv_file = AdvertisementFile(
                advertisement_id=adv.id,
                file_name=file_name,
                storage_url=url,
                storage_key=file_name,
                is_primary=is_primary
            )
            if is_primary:
                primary_set = True

            db.session.add(adv_file)

    adv.updated_at = datetime.utcnow()
    db.session.commit()
    return adv


def submit_advertisement(adv_id, artist_id):
    adv = get_advertisement_by_id(adv_id)
    if not adv:
        raise ValueError("Advertisement not found")

    user = User.query.get(artist_id)
    if adv.artist_id != artist_id and user.role != 'admin':
        raise ValueError("Not authorized")

    if adv.status != 'draft':
        raise ValueError("Only draft advertisements can be submitted")

    adv.status = 'submitted'
    adv.submitted_at = datetime.utcnow()
    
    # Update order status
    order = adv.order
    order.status = 'review_pending'
    
    # Commit all changes together
    db.session.commit()

    print(f"Advertisement {adv.id} submitted for order {order.id}")
    print(f"Order {order.id} status updated to {order.status}")
    
    # Notify external server about the submission
    _notify_external_server(adv.order.order_number)
    
    return adv


def request_revision(adv_id, notes, requested_by='client'):
    adv = get_advertisement_by_id(adv_id)
    if not adv:
        raise ValueError("Advertisement not found")

    if adv.status not in ['submitted', 'approved']:
        raise ValueError("Revision can only be requested on submitted or approved versions")

    from app.models.revision_request_model import RevisionRequest  # Avoid circular import

    adv.status = 'revision_requested'
    revision = RevisionRequest(
        advertisement_id=adv_id,
        notes=notes,
        requested_by=requested_by
    )
    db.session.add(revision)
    db.session.commit()
    return adv


def approve_advertisement(adv_id):
    adv = get_advertisement_by_id(adv_id)
    if not adv:
        raise ValueError("Advertisement not found")

    adv.status = 'approved'
    adv.approved_at = datetime.utcnow()
    adv.is_final = True

    # Mark previous approved as not final
    previous = Advertisement.query.filter(
        Advertisement.order_id == adv.order_id,
        Advertisement.is_final == True,
        Advertisement.id != adv_id
    ).first()
    if previous:
        previous.is_final = False

    # Update order status if needed
    order = adv.order
    if order.status not in ['delivered', 'completed']:
        order.status = 'completed'  # or 'delivered' based on your flow

    db.session.commit()
    return adv


def reject_advertisement(adv_id, reason=None):
    adv = get_advertisement_by_id(adv_id)
    if not adv:
        raise ValueError("Advertisement not found")

    adv.status = 'rejected'
    db.session.commit()
    return adv


def _notify_external_server(order_number):
    """
    Notify external server that an advertisement has been uploaded/submitted.
    Makes a POST request to the external server's mark-uploaded endpoint.
    
    Args:
        order_number: The order number to send to the external server
    """
    try:
        external_url = current_app.config.get('EXTERNAL_SERVER_URL')
        endpoint = current_app.config.get('EXTERNAL_SERVER_MARK_UPLOADED_ENDPOINT')
        api_key = current_app.config.get('EXTERNAL_API_KEY')
        
        if not external_url or not endpoint:
            logger.warning("External server URL or endpoint not configured")
            return
        
        full_url = f"{external_url}{endpoint}"
        
        payload = {
            'externalOrderNumber': order_number
        }
        
        headers = {
            'x-api-key': api_key,
            'Content-Type': 'application/json'
        }
        
        logger.info(f"Notifying external server about order {order_number} at {full_url}")
        
        response = requests.post(
            full_url,
            json=payload,
            headers=headers,
            timeout=10  # 10 second timeout
        )
        
        response.raise_for_status()
        
        logger.info(f"Successfully notified external server for order {order_number}. Response: {response.status_code}")
        
    except requests.exceptions.Timeout:
        logger.error(f"Timeout while notifying external server for order {order_number}")
    except requests.exceptions.RequestException as e:
        logger.error(f"Error notifying external server for order {order_number}: {str(e)}")
    except Exception as e:
        logger.error(f"Unexpected error notifying external server for order {order_number}: {str(e)}")
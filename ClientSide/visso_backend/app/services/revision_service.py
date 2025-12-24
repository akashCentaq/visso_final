# app/services/revision_service.py
from datetime import datetime
from app.models.revision_model import RevisionRequest, RevisionFile, RevisionReferenceLink
from app.models.advertisment_model import Advertisement
from app.models.order_model import Order
from app.models.user_model import User
from app.extensions import db


def get_revision_by_id(revision_id):
    """Get a single revision request by ID"""
    return RevisionRequest.query.get(revision_id)


def get_revisions_by_order(order_id):
    """Get all revision requests for an order"""
    return RevisionRequest.query.filter_by(order_id=order_id).order_by(RevisionRequest.created_at.desc()).all()


def get_revisions_by_advertisement(advertisement_id):
    """Get all revision requests for a specific advertisement"""
    return RevisionRequest.query.filter_by(advertisement_id=advertisement_id).order_by(RevisionRequest.created_at.desc()).all()


def get_revisions_by_status(order_id, status):
    """Get revision requests by status for an order"""
    return RevisionRequest.query.filter_by(order_id=order_id, status=status).order_by(RevisionRequest.created_at.desc()).all()


# app/services/revision_service.py

def create_revision_request(advertisement_id, user_id, data):
    """
    Create a new revision request with files and reference links
    
    Args:
        advertisement_id: ID of the advertisement being revised
        user_id: ID of the user requesting the revision
        data: Dictionary containing:
            - revision_notes: Required feedback/instructions
            - file_urls: Optional list of file URLs
            - file_descriptions: Optional dict mapping filenames to descriptions
            - reference_links: Optional list of dicts with 'url' and 'description'
    """
    advertisement = Advertisement.query.get_or_404(advertisement_id)
    user = User.query.get_or_404(user_id)
    order = Order.query.get_or_404(advertisement.order_id)
    
    # Validate advertisement status
    if advertisement.status not in ['submitted', 'approved']:
        raise ValueError("Revision can only be requested on submitted or approved advertisements")
    
    # Validate revision notes
    revision_notes = data.get('revision_notes', '').strip()
    if not revision_notes:
        raise ValueError("Revision notes are required")
    
    # Calculate version numbers
    for_version = advertisement.version_number
    next_version = for_version + 1
    
    # Create revision request
    revision_request = RevisionRequest(
        order_id=advertisement.order_id,
        advertisement_id=advertisement_id,
        requested_by=user_id,
        revision_notes=revision_notes,
        for_version=for_version,
        next_version=next_version,
        status='pending'
    )
    
    db.session.add(revision_request)
    db.session.flush()  # Get the revision_request.id
    
    # Handle file uploads
    file_urls = data.get('file_urls', [])
    file_descriptions = data.get('file_descriptions', {})
    
    revision_files = []
    for url in file_urls:
        if not url.strip():
            continue
            
        file_name = url.split('/')[-1].split('?')[0]  # Clean filename
        storage_key = file_name
        
        # Extract file info
        file_parts = file_name.rsplit('.', 1)
        file_type = file_parts[1] if len(file_parts) > 1 else None
        
        revision_file = RevisionFile(
            revision_request_id=revision_request.id,
            file_name=file_name,
            file_type=file_type,
            storage_url=url,
            storage_key=storage_key,
            description=file_descriptions.get(file_name, ''),
            uploaded_by=user_id
        )
        db.session.add(revision_file)
        revision_files.append(revision_file)
    
    # Handle reference links
    reference_links = data.get('reference_links', [])
    revision_reference_links = []
    for link_data in reference_links:
        if not link_data.get('url', '').strip():
            continue
            
        reference_link = RevisionReferenceLink(
            revision_request_id=revision_request.id,
            url=link_data['url'].strip(),
            description=link_data.get('description', '').strip()
        )
        db.session.add(reference_link)
        revision_reference_links.append(reference_link)
    
    # Update advertisement status
    advertisement.status = 'revision_requested'

    # Update order status to in_progress
    order.status = 'in_progress'
    
    # Increment order revision count
    order.revision_count = (order.revision_count or 0) + 1
    
    db.session.commit()
    
    # Send webhook to Node.js server
    try:
        import requests
        import os
        
        webhook_url = os.getenv('NODEJS_WEBHOOK_URL', 'http://192.168.18.92:8000/api/revisions/webhook')
        
        # Get organization details
        from app.models.organization_model import Organization
        organization = Organization.query.get(order.organization_id) if order.organization_id else None
        
        # Get service details from order
        service = order.service if hasattr(order, 'service') and order.service else None
        
        # Prepare webhook payload matching Node.js expected format
        webhook_payload = {
            'organization': {
                'id': str(order.organization_id) if order.organization_id else None,
                'name': organization.name if organization else 'Unknown',
                'contact_email': organization.contact_email if organization else user.email,
                'contact_phone': organization.contact_phone if organization else None,
                'address': organization.address if organization else None
            },
            'requester': {
                'email': user.email,
                'full_name': user.full_name if user.full_name else user.email,
                'role': user.role.lower() if user.role else 'client'
            },
            'external_order_id': str(order.id),  # Python order ID becomes external order ID in Node.js
            'revision_notes': revision_notes,
            'for_version': for_version,
            'next_version': next_version,
            'service': {
                'service_unique_id': service.service_unique_id,
                'service_name': service.service_name
            } if service else None,
            'files': [
                {
                    'file_name': f.file_name,
                    'file_type': f.file_type,
                    'file_size': None,  # If you track file size, add it here
                    'storage_url': f.storage_url,
                    'storage_key': f.storage_key,
                    'description': f.description
                } for f in revision_files
            ],
            'reference_links': [
                {
                    'url': link.url,
                    'description': link.description
                } for link in revision_reference_links
            ]
        }
        
        # Make POST request to Node.js webhook
        response = requests.post(
            webhook_url,
            json=webhook_payload,
            timeout=10,
            headers={'Content-Type': 'application/json'}
        )
        
        if response.status_code not in [200, 201]:
            print(f"Warning: Webhook failed with status {response.status_code}: {response.text}")
        else:
            print(f"Successfully sent revision webhook to Node.js server")
            
    except Exception as e:
        print(f"Warning: Failed to send webhook notification: {str(e)}")
        # Don't fail the revision creation if webhook fails
    
    return revision_request

def update_revision_status(revision_id, status):
    """
    Update the status of a revision request
    
    Args:
        revision_id: ID of the revision request
        status: New status (pending, in_progress, completed, cancelled)
    """
    revision = get_revision_by_id(revision_id)
    if not revision:
        raise ValueError("Revision request not found")
    
    valid_statuses = ['pending', 'in_progress', 'completed', 'cancelled']
    if status not in valid_statuses:
        raise ValueError(f"Invalid status. Must be one of: {', '.join(valid_statuses)}")
    
    revision.status = status
    
    if status == 'completed':
        revision.completed_at = datetime.utcnow()
    
    db.session.commit()
    return revision


def mark_revision_in_progress(revision_id, artist_id):
    """
    Mark a revision as in progress (artist has started working on it)
    
    Args:
        revision_id: ID of the revision request
        artist_id: ID of the artist working on the revision
    """
    revision = get_revision_by_id(revision_id)
    if not revision:
        raise ValueError("Revision request not found")
    
    advertisement = revision.advertisement
    if advertisement.artist_id != artist_id:
        raise ValueError("Not authorized - artist not assigned to this advertisement")
    
    if revision.status != 'pending':
        raise ValueError("Only pending revisions can be marked as in progress")
    
    revision.status = 'in_progress'
    db.session.commit()
    return revision


def complete_revision(revision_id, new_advertisement_id):
    """
    Mark a revision as completed when artist submits new version
    
    Args:
        revision_id: ID of the revision request
        new_advertisement_id: ID of the new advertisement version that addresses the revision
    """
    revision = get_revision_by_id(revision_id)
    if not revision:
        raise ValueError("Revision request not found")
    
    new_advertisement = Advertisement.query.get(new_advertisement_id)
    if not new_advertisement:
        raise ValueError("New advertisement not found")
    
    if new_advertisement.order_id != revision.order_id:
        raise ValueError("Advertisement does not belong to the same order")
    
    if new_advertisement.version_number != revision.next_version:
        raise ValueError(f"Expected version {revision.next_version}, got {new_advertisement.version_number}")
    
    revision.status = 'completed'
    revision.completed_at = datetime.utcnow()
    
    db.session.commit()
    return revision


def cancel_revision(revision_id, user_id):
    """
    Cancel a revision request
    
    Args:
        revision_id: ID of the revision request
        user_id: ID of the user cancelling the revision
    """
    revision = get_revision_by_id(revision_id)
    if not revision:
        raise ValueError("Revision request not found")
    
    if revision.requested_by != user_id:
        user = User.query.get(user_id)
        if user.role not in ['admin']:
            raise ValueError("Only the requester or admin can cancel a revision")
    
    if revision.status in ['completed', 'cancelled']:
        raise ValueError(f"Cannot cancel a revision that is already {revision.status}")
    
    revision.status = 'cancelled'
    
    # Optionally revert advertisement status if needed
    if revision.advertisement.status == 'revision_requested':
        # Check if there are other pending revisions
        other_pending = RevisionRequest.query.filter(
            RevisionRequest.advertisement_id == revision.advertisement_id,
            RevisionRequest.status.in_(['pending', 'in_progress']),
            RevisionRequest.id != revision_id
        ).first()
        
        if not other_pending:
            # Revert to previous status (submitted or approved)
            revision.advertisement.status = 'submitted'
    
    db.session.commit()
    return revision


def add_revision_file(revision_id, user_id, file_data):
    """
    Add a file to an existing revision request
    
    Args:
        revision_id: ID of the revision request
        user_id: ID of the user uploading the file
        file_data: Dictionary with file information
    """
    revision = get_revision_by_id(revision_id)
    if not revision:
        raise ValueError("Revision request not found")
    
    if revision.status in ['completed', 'cancelled']:
        raise ValueError(f"Cannot add files to a {revision.status} revision")
    
    file_name = file_data.get('file_name')
    storage_url = file_data.get('storage_url')
    
    if not file_name or not storage_url:
        raise ValueError("file_name and storage_url are required")
    
    revision_file = RevisionFile(
        revision_request_id=revision_id,
        file_name=file_name,
        file_type=file_data.get('file_type'),
        file_size=file_data.get('file_size'),
        storage_url=storage_url,
        storage_key=file_data.get('storage_key', file_name),
        description=file_data.get('description', ''),
        uploaded_by=user_id
    )
    
    db.session.add(revision_file)
    db.session.commit()
    return revision_file


def add_revision_reference_link(revision_id, link_data):
    """
    Add a reference link to an existing revision request
    
    Args:
        revision_id: ID of the revision request
        link_data: Dictionary with 'url' and optional 'description'
    """
    revision = get_revision_by_id(revision_id)
    if not revision:
        raise ValueError("Revision request not found")
    
    if revision.status in ['completed', 'cancelled']:
        raise ValueError(f"Cannot add reference links to a {revision.status} revision")
    
    url = link_data.get('url', '').strip()
    if not url:
        raise ValueError("URL is required")
    
    reference_link = RevisionReferenceLink(
        revision_request_id=revision_id,
        url=url,
        description=link_data.get('description', '').strip()
    )
    
    db.session.add(reference_link)
    db.session.commit()
    return reference_link


def delete_revision_file(file_id, user_id):
    """
    Delete a revision file
    
    Args:
        file_id: ID of the file to delete
        user_id: ID of the user requesting deletion
    """
    revision_file = RevisionFile.query.get(file_id)
    if not revision_file:
        raise ValueError("Revision file not found")
    
    revision = revision_file.revision_request
    
    # Check authorization
    user = User.query.get(user_id)
    if revision_file.uploaded_by != user_id and user.role not in ['admin']:
        raise ValueError("Not authorized to delete this file")
    
    if revision.status in ['completed', 'cancelled']:
        raise ValueError(f"Cannot delete files from a {revision.status} revision")
    
    db.session.delete(revision_file)
    db.session.commit()
    return True


def delete_revision_reference_link(link_id, user_id):
    """
    Delete a revision reference link
    
    Args:
        link_id: ID of the link to delete
        user_id: ID of the user requesting deletion
    """
    reference_link = RevisionReferenceLink.query.get(link_id)
    if not reference_link:
        raise ValueError("Reference link not found")
    
    revision = reference_link.revision_request
    
    # Check authorization
    user = User.query.get(user_id)
    if revision.requested_by != user_id and user.role not in ['admin']:
        raise ValueError("Not authorized to delete this link")
    
    if revision.status in ['completed', 'cancelled']:
        raise ValueError(f"Cannot delete links from a {revision.status} revision")
    
    db.session.delete(reference_link)
    db.session.commit()
    return True
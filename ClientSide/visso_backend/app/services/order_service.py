from datetime import datetime
import requests
import logging
from app.models.order_model import Order, ReferenceLink, OrderFile
from app.models.user_model import User
from app.models.service_model import Service
from app.extensions import db

# Configure logging
logger = logging.getLogger(__name__)

# Configuration for external server
# TODO: Move these to environment variables or config file
EXTERNAL_SERVER_URL = "http://192.168.18.92:8000/api/externalOrder/webhook"  # Replace with actual URL
EXTERNAL_SERVER_TIMEOUT = 10  # seconds
EXTERNAL_SERVER_API_KEY = "your-api-key-here"  # Replace with actual API key if needed


def send_order_to_external_server(order):
    print("Sending order to external server...")
    """
    Send order details to external server via POST request
    
    Args:
        order (Order): Order object with all details
    
    Returns:
        dict: Response from external server or error details
    """
    try:
        # Prepare order data for external server
        order_payload = {
            "order_id": order.id,
            "order_number": order.order_number,
            "title": order.title,
            "description": order.description,
            "status": order.status,
            "priority": order.priority,
            "current_version": order.current_version,
            "revision_count": order.revision_count,
            "deadline": order.deadline.isoformat() if order.deadline else None,
            "created_at": order.created_at.isoformat() if order.created_at else None,
            "service": {
                "id": order.service.id,
                "service_unique_id": order.service.service_unique_id,
                "service_name": order.service.service_name
            } if order.service else None,
            "organization": {
                "id": order.organization.id,
                "name": order.organization.name,
                "description": order.organization.description,
                "contact_email": order.organization.contact_email,
                "contact_phone": order.organization.contact_phone,
                "address": order.organization.address,
                "website": order.organization.website,
                "is_active": order.organization.is_active
            } if order.organization else None,
            "client": {
                "id": order.client.id,
                "full_name": order.client.full_name,
                "email": order.client.email,
                "role": order.client.role,
                "phone": order.client.phone,
                "organization_id": order.client.organization_id
            } if order.client else None,
            "assigned_artist": {
                "id": order.assigned_artist.id,
                "full_name": order.assigned_artist.full_name,
                "email": order.assigned_artist.email,
                "role": order.assigned_artist.role,
                "phone": order.assigned_artist.phone,
                "organization_id": order.assigned_artist.organization_id
            } if order.assigned_artist else None,
            "reference_links": [
                {
                    "id": link.id,
                    "url": link.url,
                    "description": link.description,
                    "created_at": link.created_at.isoformat() if link.created_at else None
                }
                for link in order.reference_links
            ],
            "files": [
                {
                    "id": file.id,
                    "file_name": file.file_name,
                    "file_type": file.file_type,
                    "file_size": file.file_size,
                    "storage_url": file.storage_url,
                    "file_category": file.file_category,
                    "uploaded_by": file.uploaded_by,
                    "created_at": file.created_at.isoformat() if file.created_at else None
                }
                for file in order.order_files
            ]
        }

        print("Order payload prepared for external server.", order_payload)    
        
        # Prepare headers
        headers = {
            "Content-Type": "application/json",
        }
        
        # Send POST request to external server
        logger.info(f"Sending order {order.order_number} to external server: {EXTERNAL_SERVER_URL}")
        
        response = requests.post(
            EXTERNAL_SERVER_URL,
            json=order_payload,
            headers=headers,
            timeout=EXTERNAL_SERVER_TIMEOUT
        )
        
        response.raise_for_status()  # Raise exception for bad status codes
        
        logger.info(f"Successfully sent order {order.order_number} to external server. Status: {response.status_code}")
        
        return {
            "success": True,
            "status_code": response.status_code,
            "response": response.json() if response.text else None
        }
        
    except requests.exceptions.Timeout:
        logger.error(f"Timeout while sending order {order.order_number} to external server")
        return {
            "success": False,
            "error": "Request timeout",
            "details": f"External server did not respond within {EXTERNAL_SERVER_TIMEOUT} seconds"
        }
    
    except requests.exceptions.ConnectionError:
        logger.error(f"Connection error while sending order {order.order_number} to external server")
        return {
            "success": False,
            "error": "Connection error",
            "details": "Could not connect to external server"
        }
    
    except requests.exceptions.HTTPError as e:
        logger.error(f"HTTP error while sending order {order.order_number}: {str(e)}")
        return {
            "success": False,
            "error": "HTTP error",
            "status_code": e.response.status_code if e.response else None,
            "details": e.response.text if e.response else str(e)
        }
    
    except Exception as e:
        logger.error(f"Unexpected error while sending order {order.order_number} to external server: {str(e)}")
        return {
            "success": False,
            "error": "Unexpected error",
            "details": str(e)
        }


def generate_order_number():
    """
    Generate unique order number
    
    Returns:
        str: Order number in format ORD-XXXXXX
    """
    order_count = Order.query.count()
    return f"ORD-{order_count + 1:06d}"


def get_all_orders():
    """
    Retrieve all orders from database
    
    Returns:
        list: List of Order objects
    """
    return Order.query.order_by(Order.created_at.desc()).all()


def get_order_by_id(order_id):
    """
    Retrieve an order by ID
    
    Args:
        order_id (int): Order ID
    
    Returns:
        Order: Order object or None if not found
    """
    return Order.query.get(order_id)


def get_order_by_order_number(order_number):
    """
    Retrieve an order by order number
    
    Args:
        order_number (str): Order number
    
    Returns:
        Order: Order object or None if not found
    """
    return Order.query.filter_by(order_number=order_number).first()


def get_orders_by_client(client_id):
    """
    Retrieve orders by client ID
    
    Args:
        client_id (int): Client user ID
    
    Returns:
        list: List of Order objects
    """
    return Order.query.filter_by(client_id=client_id).order_by(Order.created_at.desc()).all()


def get_orders_by_artist(artist_id):
    """
    Retrieve orders by assigned artist ID
    
    Args:
        artist_id (int): Artist user ID
    
    Returns:
        list: List of Order objects
    """
    return Order.query.filter_by(assigned_artist_id=artist_id).order_by(Order.created_at.desc()).all()


def get_orders_by_status(status):
    """
    Retrieve orders by status
    
    Args:
        status (str): Order status
    
    Returns:
        list: List of Order objects
    """
    return Order.query.filter_by(status=status).order_by(Order.created_at.desc()).all()


def get_orders_by_service(service_id):
    """
    Retrieve orders by service ID
    
    Args:
        service_id (int): Service ID
    
    Returns:
        list: List of Order objects
    """
    return Order.query.filter_by(service_id=service_id).order_by(Order.created_at.desc()).all()


def create_order(data):
    """
    Create a new order in the database and send to external server
    
    Args:
        data (dict): Order data containing:
            - client_id (int): Client user ID
            - service_id (int): Service ID (REQUIRED)
            - description (str): Order description
            - reference_links (list): List of reference URLs
            - file_urls (list): List of uploaded file URLs
            - title (str, optional): Order title
            - priority (str, optional): Order priority
            - deadline (str, optional): ISO format deadline
    
    Returns:
        Order: Created order object
    
    Raises:
        ValueError: If validation fails
    """
    # Validate client exists
    client = User.query.get(data['client_id'])
    if not client:
        raise ValueError("Client not found")
    
    if client.role != 'client':
        raise ValueError("User is not a client")
    
    # Get organization_id from client
    organization_id = client.organization_id
    if not organization_id:
        raise ValueError("Client must be associated with an organization")
    
    # Validate service exists (REQUIRED)
    if 'service_id' not in data or not data['service_id']:
        raise ValueError("Service ID is required")
    
    service = Service.query.get(data['service_id'])
    if not service:
        raise ValueError("Service not found")
    
    # Generate order number
    order_number = generate_order_number()
    
    # Create title from description if not provided
    title = data.get('title')
    if not title:
        description = data.get('description', '')
        title = description[:50] if description else f"Order {order_number}"
    
    # Create new order
    order = Order(
        order_number=order_number,
        client_id=data['client_id'],
        organization_id=organization_id,
        service_id=data['service_id'],  # Add service_id to order
        title=title,
        description=data.get('description'),
        status='pending',
        priority=data.get('priority', 'medium'),
        deadline=datetime.fromisoformat(data['deadline']) if data.get('deadline') else None
    )
    
    db.session.add(order)
    db.session.flush()  # Get order ID before adding related objects
    
    # Add reference links
    if data.get('reference_links'):
        for link_url in data['reference_links']:
            if link_url.strip():  # Skip empty links
                reference_link = ReferenceLink(
                    order_id=order.id,
                    url=link_url.strip()
                )
                db.session.add(reference_link)
    
    # Add file URLs as order files
    if data.get('file_urls'):
        for file_url in data['file_urls']:
            if file_url.strip():  # Skip empty URLs
                # Extract filename from URL
                file_name = file_url.split('/')[-1]
                
                order_file = OrderFile(
                    order_id=order.id,
                    file_name=file_name,
                    storage_url=file_url,
                    storage_key=file_name,
                    uploaded_by=data['client_id'],
                    file_category='input'
                )
                db.session.add(order_file)
    
    db.session.commit()
    
    # Refresh order to load relationships
    db.session.refresh(order)
    
    # Send order to external server (non-blocking, logs errors but doesn't fail)
    try:
        external_response = send_order_to_external_server(order)
        print(f"External server response: {external_response}")
        if not external_response.get('success'):
            logger.warning(f"Failed to send order {order.order_number} to external server: {external_response.get('error')}")
    except Exception as e:
        logger.error(f"Exception while sending order {order.order_number} to external server: {str(e)}")
        # Continue execution even if external server call fails
    
    return order


def update_order(order_id, data):
    """
    Update order information
    
    Args:
        order_id (int): Order ID
        data (dict): Fields to update
    
    Returns:
        Order: Updated order object or None if not found
    """
    order = get_order_by_id(order_id)
    
    if not order:
        return None
    
    # Update basic fields
    if 'title' in data:
        order.title = data['title']
    
    if 'description' in data:
        order.description = data['description']
    
    if 'status' in data:
        order.status = data['status']
        
        # Update completed_at if status is completed
        if data['status'] == 'completed':
            order.completed_at = datetime.utcnow()
    
    if 'priority' in data:
        order.priority = data['priority']
    
    if 'deadline' in data:
        order.deadline = datetime.fromisoformat(data['deadline']) if data['deadline'] else None
    
    if 'assigned_artist_id' in data:
        # Validate artist
        if data['assigned_artist_id']:
            artist = User.query.get(data['assigned_artist_id'])
            if not artist or artist.role != 'artist':
                raise ValueError("Invalid artist ID")
        order.assigned_artist_id = data['assigned_artist_id']
    
    # Update service_id if provided
    if 'service_id' in data:
        if data['service_id']:
            service = Service.query.get(data['service_id'])
            if not service:
                raise ValueError("Service not found")
            order.service_id = data['service_id']
        else:
            # Allow setting service_id to None if explicitly provided
            order.service_id = None
    
    db.session.commit()
    
    return order


def assign_order_to_artist(order_id, artist_id):
    """
    Assign order to an artist
    
    Args:
        order_id (int): Order ID
        artist_id (int): Artist user ID
    
    Returns:
        Order: Updated order object
    
    Raises:
        ValueError: If validation fails
    """
    order = get_order_by_id(order_id)
    if not order:
        raise ValueError("Order not found")
    
    artist = User.query.get(artist_id)
    if not artist:
        raise ValueError("Artist not found")
    
    if artist.role != 'artist':
        raise ValueError("User is not an artist")
    
    order.assigned_artist_id = artist_id
    
    db.session.commit()
    
    return order


def update_order_status(order_id, status, notes=None):
    """
    Update order status
    
    Args:
        order_id (int): Order ID
        status (str): New status
        notes (str, optional): Status change notes
    
    Returns:
        Order: Updated order object
    
    Raises:
        ValueError: If validation fails
    """
    order = get_order_by_id(order_id)
    if not order:
        raise ValueError("Order not found")
    
    valid_statuses = ['pending', 'assigned', 'in_progress', 'revision_requested', 
                      'completed', 'delivered', 'cancelled']
    
    if status not in valid_statuses:
        raise ValueError(f"Invalid status. Must be one of: {', '.join(valid_statuses)}")
    
    previous_status = order.status
    order.status = status
    
    if status == 'completed':
        order.completed_at = datetime.utcnow()
    
    db.session.commit()
    
    return order


def delete_order(order_id):
    """
    Delete an order from the database
    
    Args:
        order_id (int): Order ID
    
    Returns:
        bool: True if deleted, False if not found
    """
    order = get_order_by_id(order_id)
    
    if not order:
        return False
    
    db.session.delete(order)
    db.session.commit()
    
    return True


def add_reference_link(order_id, url, description=None):
    """
    Add a reference link to an order
    
    Args:
        order_id (int): Order ID
        url (str): Reference URL
        description (str, optional): Link description
    
    Returns:
        ReferenceLink: Created reference link object
    """
    order = get_order_by_id(order_id)
    if not order:
        raise ValueError("Order not found")
    
    reference_link = ReferenceLink(
        order_id=order_id,
        url=url,
        description=description
    )
    
    db.session.add(reference_link)
    db.session.commit()
    
    return reference_link
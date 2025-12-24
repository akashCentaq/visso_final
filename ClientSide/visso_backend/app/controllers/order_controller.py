from app.services.order_service import (
    get_all_orders,
    get_order_by_id,
    get_order_by_order_number,
    create_order,
    update_order,
    delete_order,
    assign_order_to_artist,
    update_order_status,
    get_orders_by_client,
    get_orders_by_artist,
    get_orders_by_status,
    get_orders_by_service
)


def fetch_all_orders(status=None, client_id=None, artist_id=None, service_id=None):
    """
    Fetch all orders with optional filters
    
    Args:
        status (str, optional): Filter by order status
        client_id (int, optional): Filter by client ID
        artist_id (int, optional): Filter by artist ID
        service_id (int, optional): Filter by service ID
    
    Returns:
        list: List of order dictionaries
    """
    if status:
        orders = get_orders_by_status(status)
    elif client_id:
        orders = get_orders_by_client(client_id)
    elif artist_id:
        orders = get_orders_by_artist(artist_id)
    elif service_id:
        orders = get_orders_by_service(service_id)
    else:
        orders = get_all_orders()
    
    return [_format_order(order) for order in orders]


def fetch_order_by_order_number(order_number):
    """
    Fetch a single order by order number
    
    Args:
        order_number (str): Order number
    
    Returns:
        dict: Order dictionary or None if not found
    """
    order = get_order_by_order_number(order_number)
    if order:
        return _format_order_detailed(order)
    return None


def fetch_order_by_id(order_id):
    """
    Fetch a single order by ID
    
    Args:
        order_id (int): Order ID
    
    Returns:
        dict: Order dictionary or None if not found
    """
    order = get_order_by_id(order_id)
    
    if order:
        return _format_order_detailed(order)
    return None


def add_order(data):
    """
    Create a new order with validation
    
    Args:
        data (dict): Order data containing description, reference_links, file_urls, client_id, service_id
    
    Returns:
        dict: Created order dictionary
    
    Raises:
        ValueError: If validation fails
    """
    # Validate required fields
    if 'client_id' not in data:
        raise ValueError("Missing required field: client_id")
    
    if 'service_id' not in data:
        raise ValueError("Missing required field: service_id")
    
    # Validate that at least one field is provided
    if not data.get('description') and not data.get('reference_links') and not data.get('file_urls'):
        raise ValueError("At least one of description, reference_links, or file_urls must be provided")
    
    # Create order through service
    order = create_order(data)
    
    return _format_order_detailed(order)


def modify_order(order_id, data):
    """
    Update order information
    
    Args:
        order_id (int): Order ID
        data (dict): Fields to update
    
    Returns:
        dict: Updated order dictionary or None if not found
    
    Raises:
        ValueError: If validation fails
    """
    order = update_order(order_id, data)
    
    if order:
        return _format_order_detailed(order)
    return None


def remove_order(order_id):
    """
    Delete an order
    
    Args:
        order_id (int): Order ID
    
    Returns:
        bool: True if deleted, False if not found
    """
    return delete_order(order_id)


def assign_artist_to_order(order_id, artist_id):
    """
    Assign an artist to an order
    
    Args:
        order_id (int): Order ID
        artist_id (int): Artist user ID
    
    Returns:
        dict: Updated order dictionary
    
    Raises:
        ValueError: If validation fails
    """
    order = assign_order_to_artist(order_id, artist_id)
    return _format_order_detailed(order)


def change_order_status(order_id, status, notes=None):
    """
    Change order status
    
    Args:
        order_id (int): Order ID
        status (str): New status
        notes (str, optional): Status change notes
    
    Returns:
        dict: Updated order dictionary
    
    Raises:
        ValueError: If validation fails
    """
    order = update_order_status(order_id, status, notes)
    return _format_order_detailed(order)


def _format_order(order):
    """
    Format order object for basic list view
    
    Args:
        order (Order): Order model instance
    
    Returns:
        dict: Formatted order data
    """
    return {
        'id': order.id,
        'order_number': order.order_number,
        'title': order.title,
        'status': order.status,
        'priority': order.priority,
        'service_id': order.service_id,
        'service_name': order.service.service_name if order.service else None,
        'service_unique_id': order.service.service_unique_id if order.service else None,
        'organization_id': order.organization_id,
        'organization_name': order.organization.name if order.organization else None,
        'client_id': order.client_id,
        'client_name': order.client.full_name if order.client else None,
        'assigned_artist_id': order.assigned_artist_id,
        'artist_name': order.assigned_artist.full_name if order.assigned_artist else None,
        'deadline': order.deadline.isoformat() if order.deadline else None,
        'created_at': order.created_at.isoformat() if order.created_at else None
    }


def _format_order_detailed(order):
    """
    Format order object with detailed information
    
    Args:
        order (Order): Order model instance
    
    Returns:
        dict: Formatted order data with all fields
    """
    return {
        'id': order.id,
        'order_number': order.order_number,
        'title': order.title,
        'description': order.description,
        'status': order.status,
        'priority': order.priority,
        'service_id': order.service_id,
        'service': {
            'id': order.service.id,
            'service_unique_id': order.service.service_unique_id,
            'service_name': order.service.service_name,
            'created_by': order.service.created_by
        } if order.service else None,
        'organization_id': order.organization_id,
        'organization_name': order.organization.name if order.organization else None,
        'client_id': order.client_id,
        'client_name': order.client.full_name if order.client else None,
        'client_email': order.client.email if order.client else None,
        'assigned_artist_id': order.assigned_artist_id,
        'artist_name': order.assigned_artist.full_name if order.assigned_artist else None,
        'artist_email': order.assigned_artist.email if order.assigned_artist else None,
        'deadline': order.deadline.isoformat() if order.deadline else None,
        'current_version': order.current_version,
        'revision_count': order.revision_count,
        'created_at': order.created_at.isoformat() if order.created_at else None,
        'updated_at': order.updated_at.isoformat() if order.updated_at else None,
        'completed_at': order.completed_at.isoformat() if order.completed_at else None,
        'reference_links': [
            {
                'id': link.id,
                'url': link.url,
                'description': link.description,
                'created_at': link.created_at.isoformat() if link.created_at else None
            }
            for link in order.reference_links
        ],
        'files': [
            {
                'id': file.id,
                'file_name': file.file_name,
                'file_type': file.file_type,
                'file_size': file.file_size,
                'storage_url': file.storage_url,
                'file_category': file.file_category,
                'uploaded_by': file.uploaded_by,
                'created_at': file.created_at.isoformat() if file.created_at else None
            }
            for file in order.order_files
        ]
    }
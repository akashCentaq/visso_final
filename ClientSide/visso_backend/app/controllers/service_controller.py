from app.services.service_service import (
    get_all_services,
    get_service_by_id,
    get_service_by_unique_id,
    get_services_by_creator,
    create_service,
    update_service,
    delete_service,
    search_services
)


def fetch_all_services(search_query=None, creator_id=None):
    """
    Fetch all services with optional filters
    
    Args:
        search_query (str, optional): Search by name or unique ID
        creator_id (int, optional): Filter by creator ID
    
    Returns:
        list: List of service dictionaries
    """
    if search_query:
        services = search_services(search_query)
    elif creator_id:
        services = get_services_by_creator(creator_id)
    else:
        services = get_all_services()
    
    return [_format_service(service) for service in services]


def fetch_service_by_id(service_id):
    """
    Fetch a single service by ID
    
    Args:
        service_id (int): Service ID
    
    Returns:
        dict: Service dictionary or None if not found
    """
    service = get_service_by_id(service_id)
    
    if service:
        return _format_service_detailed(service)
    return None


def fetch_service_by_unique_id(service_unique_id):
    """
    Fetch a single service by unique ID
    
    Args:
        service_unique_id (str): Service unique ID
    
    Returns:
        dict: Service dictionary or None if not found
    """
    service = get_service_by_unique_id(service_unique_id)
    
    if service:
        return _format_service_detailed(service)
    return None


def add_service(data):
    """
    Create a new service with validation
    
    Args:
        data (dict): Service data containing service_name, created_by (optional)
    
    Returns:
        dict: Created service dictionary
    
    Raises:
        ValueError: If validation fails
    """
    # Validate required fields
    if 'service_name' not in data or not data['service_name']:
        raise ValueError("Missing required field: service_name")
    
    # created_by is now optional for external API calls
    # if 'created_by' not in data:
    #     raise ValueError("Missing required field: created_by")
    
    # Create service through service layer
    service = create_service(data)
    
    return _format_service_detailed(service)


def modify_service(service_id, data):
    """
    Update service information
    
    Args:
        service_id (int): Service ID
        data (dict): Fields to update
    
    Returns:
        dict: Updated service dictionary or None if not found
    
    Raises:
        ValueError: If validation fails
    """
    service = update_service(service_id, data)
    
    if service:
        return _format_service_detailed(service)
    return None


def remove_service(service_id):
    """
    Delete a service
    
    Args:
        service_id (int): Service ID
    
    Returns:
        bool: True if deleted, False if not found
    
    Raises:
        ValueError: If service has associated orders
    """
    return delete_service(service_id)


def _format_service(service):
    """
    Format service object for basic list view
    
    Args:
        service (Service): Service model instance
    
    Returns:
        dict: Formatted service data
    """
    return {
        'id': service.id,
        'service_unique_id': service.service_unique_id,
        'service_name': service.service_name,
        'created_by': service.created_by,
        'creator_name': service.creator.full_name if service.creator else None,
        'created_at': service.created_at.isoformat() if service.created_at else None
    }


def _format_service_detailed(service):
    """
    Format service object with detailed information
    
    Args:
        service (Service): Service model instance
    
    Returns:
        dict: Formatted service data with all fields
    """
    return {
        'id': service.id,
        'service_unique_id': service.service_unique_id,
        'service_name': service.service_name,
        'created_by': service.created_by,
        'creator_name': service.creator.full_name if service.creator else None,
        'creator_email': service.creator.email if service.creator else None,
        'created_at': service.created_at.isoformat() if service.created_at else None,
        'updated_at': service.updated_at.isoformat() if service.updated_at else None,
        'orders_count': service.orders.count() if hasattr(service, 'orders') else 0
    }
from app.models.service_model import Service
from app.models.user_model import User
from app.extensions import db


def generate_service_unique_id():
    """
    Generate unique service ID
    
    Returns:
        str: Service unique ID in format SRV-XXXXXX
    """
    service_count = Service.query.count()
    return f"SRV-{service_count + 1:06d}"


def get_all_services():
    """
    Retrieve all services from database
    
    Returns:
        list: List of Service objects
    """
    return Service.query.order_by(Service.created_at.desc()).all()


def get_service_by_id(service_id):
    """
    Retrieve a service by ID
    
    Args:
        service_id (int): Service ID
    
    Returns:
        Service: Service object or None if not found
    """
    return Service.query.get(service_id)


def get_service_by_unique_id(service_unique_id):
    """
    Retrieve a service by unique ID
    
    Args:
        service_unique_id (str): Service unique ID
    
    Returns:
        Service: Service object or None if not found
    """
    return Service.query.filter_by(service_unique_id=service_unique_id).first()


def get_services_by_creator(creator_id):
    """
    Retrieve services created by a specific user
    
    Args:
        creator_id (int): Creator user ID
    
    Returns:
        list: List of Service objects
    """
    return Service.query.filter_by(created_by=creator_id).order_by(Service.created_at.desc()).all()


def create_service(data):
    """
    Create a new service in the database
    
    Args:
        data (dict): Service data containing:
            - service_name (str): Name of the service
            - created_by (int): User ID of the creator
            - service_unique_id (str, optional): Custom unique ID (auto-generated if not provided)
    
    Returns:
        Service: Created service object
    
    Raises:
        ValueError: If validation fails
    """
    # Validate creator exists (skip if created_by is None)
    if data.get('created_by') is not None:
        creator = User.query.get(data['created_by'])
        if not creator:
            raise ValueError("Creator user not found")
        
        # Check if creator is admin (optional validation based on your business logic)
        if creator.role != 'admin':
            raise ValueError("Only admins can create services")
    
    # Generate unique ID if not provided
    service_unique_id = data.get('service_unique_id', generate_service_unique_id())
    
    # Check if service unique ID already exists
    existing_service = get_service_by_unique_id(service_unique_id)
    if existing_service:
        raise ValueError(f"Service with unique ID {service_unique_id} already exists")
    
    # Validate service name is provided
    if not data.get('service_name'):
        raise ValueError("Service name is required")
    
    # Create new service
    service = Service(
        service_unique_id=service_unique_id,
        service_name=data['service_name'],
        created_by=data.get('created_by')
    )
    
    db.session.add(service)
    db.session.commit()
    
    return service


def update_service(service_id, data):
    """
    Update service information
    
    Args:
        service_id (int): Service ID
        data (dict): Fields to update
    
    Returns:
        Service: Updated service object or None if not found
    
    Raises:
        ValueError: If validation fails
    """
    service = get_service_by_id(service_id)
    
    if not service:
        return None
    
    # Update service name if provided
    if 'service_name' in data:
        if not data['service_name']:
            raise ValueError("Service name cannot be empty")
        service.service_name = data['service_name']
    
    # Update service unique ID if provided
    if 'service_unique_id' in data:
        # Check if new unique ID already exists for another service
        existing_service = get_service_by_unique_id(data['service_unique_id'])
        if existing_service and existing_service.id != service_id:
            raise ValueError(f"Service with unique ID {data['service_unique_id']} already exists")
        service.service_unique_id = data['service_unique_id']
    
    db.session.commit()
    
    return service


def delete_service(service_id):
    """
    Delete a service from the database
    
    Args:
        service_id (int): Service ID
    
    Returns:
        bool: True if deleted, False if not found
    
    Raises:
        ValueError: If service has associated orders
    """
    service = get_service_by_id(service_id)
    
    if not service:
        return False
    
    # Check if service has associated orders
    if service.orders.count() > 0:
        raise ValueError("Cannot delete service with associated orders")
    
    db.session.delete(service)
    db.session.commit()
    
    return True


def search_services(query):
    """
    Search services by name or unique ID
    
    Args:
        query (str): Search query
    
    Returns:
        list: List of matching Service objects
    """
    search_pattern = f"%{query}%"
    return Service.query.filter(
        (Service.service_name.ilike(search_pattern)) |
        (Service.service_unique_id.ilike(search_pattern))
    ).order_by(Service.created_at.desc()).all()
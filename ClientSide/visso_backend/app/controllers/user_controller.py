from app.services.user_service import (
    get_all_users,
    get_user_by_id,
    create_user,
    update_user,
    delete_user,
    get_users_by_role
)


def fetch_all_users(role=None):
    """
    Fetch all users or filter by role
    
    Args:
        role (str, optional): Filter by user role (client, artist, admin)
    
    Returns:
        list: List of user dictionaries
    """
    if role:
        # Validate role
        valid_roles = ['client', 'artist', 'admin']
        if role not in valid_roles:
            raise ValueError(f"Invalid role. Must be one of: {', '.join(valid_roles)}")
        
        users = get_users_by_role(role)
    else:
        users = get_all_users()
    
    return [_format_user(user) for user in users]


def fetch_user_by_id(user_id):
    """
    Fetch a single user by ID
    
    Args:
        user_id (int): User ID
    
    Returns:
        dict: User dictionary or None if not found
    """
    user = get_user_by_id(user_id)
    
    if user:
        return _format_user_detailed(user)
    return None


def add_user(data):
    """
    Create a new user with validation
    
    Args:
        data (dict): User data containing email, password, role, organization_id, etc.
    
    Returns:
        dict: Created user dictionary
    
    Raises:
        ValueError: If validation fails
    """
    # Validate required fields
    required_fields = ['email', 'password', 'role', 'organization_id']
    for field in required_fields:
        if field not in data or not data[field]:
            raise ValueError(f"Missing required field: {field}")
    
    # Validate role
    valid_roles = ['client', 'artist', 'admin']
    if data['role'] not in valid_roles:
        raise ValueError(f"Invalid role. Must be one of: {', '.join(valid_roles)}")
    
    # Validate email format (basic validation)
    if '@' not in data['email']:
        raise ValueError("Invalid email format")
    
    # Create user through service
    user = create_user(data)
    
    return _format_user_detailed(user)


def modify_user(user_id, data):
    """
    Update user information
    
    Args:
        user_id (int): User ID
        data (dict): Fields to update
    
    Returns:
        dict: Updated user dictionary or None if not found
    
    Raises:
        ValueError: If validation fails
    """
    # Validate role if provided
    if 'role' in data:
        valid_roles = ['client', 'artist', 'admin']
        if data['role'] not in valid_roles:
            raise ValueError(f"Invalid role. Must be one of: {', '.join(valid_roles)}")
    
    # Validate email format if provided
    if 'email' in data and '@' not in data['email']:
        raise ValueError("Invalid email format")
    
    user = update_user(user_id, data)
    
    if user:
        return _format_user_detailed(user)
    return None


def remove_user(user_id):
    """
    Delete a user
    
    Args:
        user_id (int): User ID
    
    Returns:
        bool: True if deleted, False if not found
    """
    return delete_user(user_id)


def _format_user(user):
    """
    Format user object for basic list view
    
    Args:
        user (User): User model instance
    
    Returns:
        dict: Formatted user data
    """
    return {
        'id': user.id,
        'email': user.email,
        'full_name': user.full_name,
        'role': user.role,
        'is_active': user.is_active
    }


def _format_user_detailed(user):
    """
    Format user object with detailed information
    
    Args:
        user (User): User model instance
    
    Returns:
        dict: Formatted user data with all fields
    """
    return {
        'id': user.id,
        'email': user.email,
        'full_name': user.full_name,
        'role': user.role,
        'phone': user.phone,
        'organization_id': user.organization_id,
        'organization_name': user.organization.name if user.organization else None,
        'is_active': user.is_active,
        'created_at': user.created_at.isoformat() if user.created_at else None,
        'updated_at': user.updated_at.isoformat() if user.updated_at else None,
        # Include relationship counts
        'client_orders_count': user.client_orders.count() if hasattr(user, 'client_orders') else 0,
        'artist_orders_count': user.artist_orders.count() if hasattr(user, 'artist_orders') else 0,
        'advertisements_count': user.advertisements.count() if hasattr(user, 'advertisements') else 0,
    }
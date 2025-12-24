from werkzeug.security import generate_password_hash, check_password_hash
from app.models.user_model import User
from app.extensions import db


def get_all_users():
    """
    Retrieve all users from database
    
    Returns:
        list: List of User objects
    """
    return User.query.all()


def get_user_by_id(user_id):
    """
    Retrieve a user by ID
    
    Args:
        user_id (int): User ID
    
    Returns:
        User: User object or None if not found
    """
    return User.query.get(user_id)


def get_user_by_email(email):
    """
    Retrieve a user by email
    
    Args:
        email (str): User email
    
    Returns:
        User: User object or None if not found
    """
    return User.query.filter_by(email=email).first()


def get_users_by_role(role):
    """
    Retrieve users by role
    
    Args:
        role (str): User role (client, artist, admin)
    
    Returns:
        list: List of User objects
    """
    return User.query.filter_by(role=role).all()


def get_active_users():
    """
    Retrieve all active users
    
    Returns:
        list: List of active User objects
    """
    return User.query.filter_by(is_active=True).all()


def create_user(data):
    """
    Create a new user in the database
    
    Args:
        data (dict): User data containing:
            - email (str): User email
            - password (str): Plain text password (will be hashed)
            - role (str): User role
            - organization_id (int): Organization ID
            - full_name (str, optional): User's full name
            - phone (str, optional): User's phone number
    
    Returns:
        User: Created user object
    
    Raises:
        ValueError: If user with email already exists or organization not found
    """
    # Check if user already exists
    existing_user = get_user_by_email(data['email'])
    if existing_user:
        raise ValueError(f"User with email {data['email']} already exists")
    
    # Validate organization exists
    from app.models.organization_model import Organization
    organization = Organization.query.get(data['organization_id'])
    if not organization:
        raise ValueError("Organization not found")
    
    # Hash the password
    password_hash = generate_password_hash(data['password'], method='pbkdf2:sha256')
    
    # Create new user
    user = User(
        email=data['email'],
        password_hash=password_hash,
        role=data['role'],
        organization_id=data['organization_id'],
        full_name=data.get('full_name'),
        phone=data.get('phone'),
        is_active=data.get('is_active', True)
    )
    
    db.session.add(user)
    db.session.commit()
    
    return user


def update_user(user_id, data):
    """
    Update user information
    
    Args:
        user_id (int): User ID
        data (dict): Fields to update
    
    Returns:
        User: Updated user object or None if not found
    
    Raises:
        ValueError: If email already exists for another user or organization not found
    """
    user = get_user_by_id(user_id)
    
    if not user:
        return None
    
    # Update email if provided and check uniqueness
    if 'email' in data and data['email'] != user.email:
        existing_user = get_user_by_email(data['email'])
        if existing_user:
            raise ValueError(f"User with email {data['email']} already exists")
        user.email = data['email']
    
    # Update organization_id if provided
    if 'organization_id' in data:
        from app.models.organization_model import Organization
        organization = Organization.query.get(data['organization_id'])
        if not organization:
            raise ValueError("Organization not found")
        user.organization_id = data['organization_id']
    
    # Update password if provided
    if 'password' in data:
        user.password_hash = generate_password_hash(data['password'], method='pbkdf2:sha256')
    
    # Update other fields
    if 'full_name' in data:
        user.full_name = data['full_name']
    
    if 'role' in data:
        user.role = data['role']
    
    if 'phone' in data:
        user.phone = data['phone']
    
    if 'is_active' in data:
        user.is_active = data['is_active']
    
    db.session.commit()
    
    return user


def delete_user(user_id):
    """
    Delete a user from the database
    
    Args:
        user_id (int): User ID
    
    Returns:
        bool: True if deleted, False if not found
    """
    user = get_user_by_id(user_id)
    
    if not user:
        return False
    
    db.session.delete(user)
    db.session.commit()
    
    return True


def verify_password(user, password):
    """
    Verify user password
    
    Args:
        user (User): User object
        password (str): Plain text password
    
    Returns:
        bool: True if password matches, False otherwise
    """
    return check_password_hash(user.password_hash, password)


def activate_user(user_id):
    """
    Activate a user account
    
    Args:
        user_id (int): User ID
    
    Returns:
        User: Updated user object or None if not found
    """
    return update_user(user_id, {'is_active': True})


def deactivate_user(user_id):
    """
    Deactivate a user account
    
    Args:
        user_id (int): User ID
    
    Returns:
        User: Updated user object or None if not found
    """
    return update_user(user_id, {'is_active': False})


def get_or_create_default_organization():
    """
    Get or create a default organization for system users
    
    Returns:
        Organization: Default organization object
    """
    from app.models.organization_model import Organization
    
    default_org = Organization.query.filter_by(name='System').first()
    
    if not default_org:
        default_org = Organization(
            name='System',
            description='Default system organization',
            is_active=True
        )
        db.session.add(default_org)
        db.session.commit()
    
    return default_org


def create_admin_user_if_not_exists(user_id):
    """
    Create an admin user with specific ID if it doesn't exist
    
    Args:
        user_id (int): User ID to create
    
    Returns:
        User: Existing or newly created admin user
    """
    user = get_user_by_id(user_id)
    
    if user:
        return user
    
    # Get or create default organization
    default_org = get_or_create_default_organization()
    
    # Create admin user with the specified ID
    import secrets
    random_password = secrets.token_urlsafe(16)
    
    user = User(
        id=user_id,
        email=f'admin_{user_id}@system.local',
        password_hash=generate_password_hash(random_password, method='pbkdf2:sha256'),
        role='admin',
        organization_id=default_org.id,
        full_name=f'System Admin {user_id}',
        is_active=True
    )
    
    db.session.add(user)
    db.session.commit()
    
    return user
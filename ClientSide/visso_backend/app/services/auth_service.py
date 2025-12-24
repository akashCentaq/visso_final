from werkzeug.security import check_password_hash, generate_password_hash
from app.models.user_model import User
from app.extensions import db
from datetime import datetime


# Optional: Token blacklist storage (for production, use Redis)
# For this example, we'll use a simple in-memory set
_token_blacklist = set()


def authenticate_user(email, password):
    """
    Authenticate user with email and password
    
    Args:
        email (str): User email
        password (str): Plain text password
    
    Returns:
        User: User object if authentication successful
        None: If authentication fails
    """
    # Get user by email
    user = User.query.filter_by(email=email).first()
    
    if not user:
        return None
    
    # Verify password
    if not check_password_hash(user.password_hash, password):
        return None
    
    return user


def verify_user_password(user_id, password):
    """
    Verify user password
    
    Args:
        user_id (int): User ID
        password (str): Plain text password
    
    Returns:
        bool: True if password is correct, False otherwise
    """
    user = User.query.get(user_id)
    
    if not user:
        return False
    
    return check_password_hash(user.password_hash, password)


def update_user_password(user_id, new_password):
    """
    Update user password
    
    Args:
        user_id (int): User ID
        new_password (str): New plain text password
    
    Returns:
        bool: True if update successful, False otherwise
    """
    user = User.query.get(user_id)
    
    if not user:
        return False
    
    # Hash new password
    user.password_hash = generate_password_hash(new_password, method='pbkdf2:sha256')
    user.updated_at = datetime.utcnow()
    
    db.session.commit()
    
    return True


def invalidate_token(token):
    """
    Add token to blacklist
    
    Args:
        token (str): JWT token to invalidate
    
    Returns:
        bool: True if token added to blacklist
    
    Note:
        In production, use Redis with TTL equal to token expiration time
        For example:
        redis_client.setex(f"blacklist:{token}", token_ttl, "1")
    """
    _token_blacklist.add(token)
    return True


def is_token_blacklisted(token):
    """
    Check if token is blacklisted
    
    Args:
        token (str): JWT token
    
    Returns:
        bool: True if token is blacklisted
    """
    return token in _token_blacklist


def get_user_by_email(email):
    """
    Get user by email address
    
    Args:
        email (str): User email
    
    Returns:
        User: User object or None if not found
    """
    return User.query.filter_by(email=email).first()


def update_last_login(user_id):
    """
    Update user's last login timestamp
    
    Args:
        user_id (int): User ID
    
    Returns:
        bool: True if update successful
    
    Note:
        You may need to add a 'last_login' field to your User model
    """
    user = User.query.get(user_id)
    
    if not user:
        return False
    
    # If you add last_login field to User model:
    # user.last_login = datetime.utcnow()
    user.updated_at = datetime.utcnow()
    
    db.session.commit()
    
    return True


def create_password_reset_token(email):
    """
    Create password reset token for user
    
    Args:
        email (str): User email
    
    Returns:
        str: Password reset token or None if user not found
    
    Note:
        This is a placeholder. In production, you'd generate a unique token
        and store it in database with expiration time
    """
    user = get_user_by_email(email)
    
    if not user:
        return None
    
    # In production, generate and store reset token
    # reset_token = secrets.token_urlsafe(32)
    # Store in database with expiration
    
    return "reset_token_placeholder"


def verify_password_reset_token(token):
    """
    Verify password reset token
    
    Args:
        token (str): Password reset token
    
    Returns:
        User: User object if token valid, None otherwise
    
    Note:
        This is a placeholder. In production, you'd verify token from database
    """
    # In production, check token in database and verify expiration
    return None


def reset_password_with_token(token, new_password):
    """
    Reset user password using reset token
    
    Args:
        token (str): Password reset token
        new_password (str): New password
    
    Returns:
        bool: True if password reset successful
    
    Note:
        This is a placeholder. In production, you'd verify token and update password
    """
    user = verify_password_reset_token(token)
    
    if not user:
        return False
    
    user.password_hash = generate_password_hash(new_password, method='pbkdf2:sha256')
    user.updated_at = datetime.utcnow()
    
    db.session.commit()
    
    return True
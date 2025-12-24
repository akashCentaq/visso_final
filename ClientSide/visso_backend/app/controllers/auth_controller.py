import jwt
from datetime import datetime, timedelta
from flask import current_app
from app.services.auth_service import (
    authenticate_user,
    invalidate_token,
    verify_user_password,
    update_user_password
)
from app.services.user_service import get_user_by_id


def login_user(email, password):
    """
    Authenticate user and generate tokens
    
    Args:
        email (str): User email
        password (str): User password
    
    Returns:
        dict: Access token, refresh token, and user info
        None: If authentication fails
    
    Raises:
        ValueError: If user is inactive
    """
    # Authenticate user
    user = authenticate_user(email, password)
    
    if not user:
        return None
    
    # Check if user is active
    if not user.is_active:
        raise ValueError("User account is inactive")
    
    # Generate tokens
    access_token = _generate_access_token(user.id)
    refresh_token = _generate_refresh_token(user.id)
    
    return {
        'access_token': access_token,
        'refresh_token': refresh_token,
        'user': {
            'id': user.id,
            'email': user.email,
            'full_name': user.full_name,
            'role': user.role,
            'is_active': user.is_active,
            'organization_id': user.organization_id
        }
    }


def logout_user(user_id, token):
    """
    Logout user by invalidating token
    
    Args:
        user_id (int): User ID
        token (str): JWT token to invalidate
    
    Returns:
        bool: True if logout successful
    """
    # In a production app, you'd store invalidated tokens in Redis or database
    # For now, we'll just return True as JWT is stateless
    
    # Optional: Add token to blacklist
    success = invalidate_token(token)
    
    return success


def refresh_access_token(refresh_token):
    """
    Generate new access token from refresh token
    
    Args:
        refresh_token (str): Valid refresh token
    
    Returns:
        dict: New access token
        None: If refresh token is invalid
    
    Raises:
        jwt.ExpiredSignatureError: If token has expired
        jwt.InvalidTokenError: If token is invalid
    """
    try:
        # Decode refresh token
        data = jwt.decode(
            refresh_token,
            current_app.config['SECRET_KEY'],
            algorithms=["HS256"]
        )
        
        user_id = data['user_id']
        
        # Verify user still exists and is active
        user = get_user_by_id(user_id)
        
        if not user or not user.is_active:
            return None
        
        # Generate new access token
        new_access_token = _generate_access_token(user_id)
        
        return {
            'access_token': new_access_token
        }
        
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError) as e:
        raise e


def get_current_user_info(user_id):
    """
    Get current user information
    
    Args:
        user_id (int): User ID
    
    Returns:
        dict: User information
        None: If user not found
    """
    user = get_user_by_id(user_id)
    
    if not user:
        return None
    
    return {
        'id': user.id,
        'email': user.email,
        'full_name': user.full_name,
        'role': user.role,
        'phone': user.phone,
        'is_active': user.is_active,
        'created_at': user.created_at.isoformat() if user.created_at else None,
        'client_orders_count': user.client_orders.count() if hasattr(user, 'client_orders') else 0,
        'artist_orders_count': user.artist_orders.count() if hasattr(user, 'artist_orders') else 0,
    }


def change_user_password(user_id, old_password, new_password):
    """
    Change user password
    
    Args:
        user_id (int): User ID
        old_password (str): Current password
        new_password (str): New password
    
    Returns:
        bool: True if password changed successfully
        False: If old password is incorrect
    
    Raises:
        ValueError: If new password is invalid
    """
    # Validate new password
    if len(new_password) < 8:
        raise ValueError("New password must be at least 8 characters long")
    
    # Verify old password
    if not verify_user_password(user_id, old_password):
        return False
    
    # Update password
    success = update_user_password(user_id, new_password)
    
    return success


def _generate_access_token(user_id):
    """
    Generate JWT access token
    
    Args:
        user_id (int): User ID
    
    Returns:
        str: JWT access token
    """
    payload = {
        'user_id': user_id,
        'exp': datetime.utcnow() + timedelta(hours=1),  # Token expires in 1 hour
        'iat': datetime.utcnow(),
        'type': 'access'
    }
    
    token = jwt.encode(
        payload,
        current_app.config['SECRET_KEY'],
        algorithm='HS256'
    )
    
    return token


def _generate_refresh_token(user_id):
    """
    Generate JWT refresh token
    
    Args:
        user_id (int): User ID
    
    Returns:
        str: JWT refresh token
    """
    payload = {
        'user_id': user_id,
        'exp': datetime.utcnow() + timedelta(days=30),  # Token expires in 30 days
        'iat': datetime.utcnow(),
        'type': 'refresh'
    }
    
    token = jwt.encode(
        payload,
        current_app.config['SECRET_KEY'],
        algorithm='HS256'
    )
    
    return token


def decode_token(token):
    """
    Decode and validate JWT token
    
    Args:
        token (str): JWT token
    
    Returns:
        dict: Decoded token payload
    
    Raises:
        jwt.ExpiredSignatureError: If token has expired
        jwt.InvalidTokenError: If token is invalid
    """
    return jwt.decode(
        token,
        current_app.config['SECRET_KEY'],
        algorithms=["HS256"]
    )
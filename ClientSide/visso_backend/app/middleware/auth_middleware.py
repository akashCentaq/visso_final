from functools import wraps
from flask import request, jsonify, g
from flask import current_app
import jwt
from datetime import datetime
from app.services.user_service import get_user_by_id
from app.services.auth_service import is_token_blacklisted
import secrets


class AuthMiddleware:
    """
    Authentication middleware for JWT token validation and user extraction
    """
    
    @staticmethod
    def decode_token(token):
        """
        Decode and validate JWT token
        
        Args:
            token (str): JWT token to decode
            
        Returns:
            dict: Decoded token payload
            
        Raises:
            jwt.ExpiredSignatureError: If token has expired
            jwt.InvalidTokenError: If token is invalid
        """
        try:
            payload = jwt.decode(
                token,
                current_app.config['SECRET_KEY'],
                algorithms=["HS256"]
            )
            return payload
        except jwt.ExpiredSignatureError:
            raise jwt.ExpiredSignatureError("Token has expired")
        except jwt.InvalidTokenError:
            raise jwt.InvalidTokenError("Invalid token")
    
    @staticmethod
    def extract_token_from_header():
        """
        Extract JWT token from Authorization header
        
        Returns:
            str: JWT token or None if not found
        """
        auth_header = request.headers.get('Authorization', None)
        
        if not auth_header:
            return None
        
        try:
            # Expected format: Bearer <token>
            parts = auth_header.split()
            
            if parts[0].lower() != 'bearer':
                return None
            
            if len(parts) != 2:
                return None
            
            token = parts[1]
            return token
        except Exception:
            return None
    
    @staticmethod
    def get_user_from_token(token):
        """
        Extract user details from JWT token
        
        Args:
            token (str): JWT token
            
        Returns:
            dict: User details or None if invalid
        """
        try:
            # Decode the token
            payload = AuthMiddleware.decode_token(token)
            
            # Extract user_id from payload
            user_id = payload.get('user_id')
            
            if not user_id:
                return None
            
            # Get user from database
            user = get_user_by_id(user_id)
            
            if not user:
                return None
            
            # Check if user is active
            if not user.is_active:
                return None
            
            # Return user details
            return {
                'id': user.id,
                'email': user.email,
                'full_name': user.full_name,
                'role': user.role,
                'phone': user.phone,
                'is_active': user.is_active,
                'token_type': payload.get('type', 'access'),
                'token_issued_at': payload.get('iat'),
                'token_expires_at': payload.get('exp')
            }
            
        except jwt.ExpiredSignatureError:
            return {'error': 'Token has expired'}
        except jwt.InvalidTokenError:
            return {'error': 'Invalid token'}
        except Exception as e:
            return {'error': str(e)}


def auth_required(roles=None):
    """
    Decorator for routes that require authentication
    
    Args:
        roles (list, optional): List of allowed roles for this route
        
    Example:
        @auth_required()  # Any authenticated user
        @auth_required(roles=['admin'])  # Only admin users
        @auth_required(roles=['admin', 'artist'])  # Admin or artist users
    """
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            # Extract token from header
            token = AuthMiddleware.extract_token_from_header()
            
            if not token:
                return jsonify({'error': 'Token is missing'}), 401
            
            # Check if token is blacklisted
            if is_token_blacklisted(token):
                return jsonify({'error': 'Token has been revoked'}), 401
            
            # Get user details from token
            user_data = AuthMiddleware.get_user_from_token(token)
            
            if not user_data:
                return jsonify({'error': 'Invalid or expired token'}), 401
            
            # Check for errors in user_data
            if 'error' in user_data:
                return jsonify({'error': user_data['error']}), 401
            
            # Check role-based access if roles are specified
            if roles:
                if user_data['role'] not in roles:
                    return jsonify({
                        'error': f'Access denied. Required roles: {", ".join(roles)}'
                    }), 403
            
            # Store user data in Flask's g object for access in route
            g.current_user = user_data
            g.current_user_id = user_data['id']
            g.current_token = token
            
            # Call the actual route function
            return f(*args, **kwargs)
        
        return decorated_function
    return decorator


def optional_auth():
    """
    Decorator for routes where authentication is optional
    Sets g.current_user to None or user data if authenticated
    """
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            # Extract token from header
            token = AuthMiddleware.extract_token_from_header()
            
            if token and not is_token_blacklisted(token):
                # Try to get user details from token
                user_data = AuthMiddleware.get_user_from_token(token)
                
                if user_data and 'error' not in user_data:
                    g.current_user = user_data
                    g.current_user_id = user_data['id']
                    g.current_token = token
                else:
                    g.current_user = None
                    g.current_user_id = None
                    g.current_token = None
            else:
                g.current_user = None
                g.current_user_id = None
                g.current_token = None
            
            return f(*args, **kwargs)
        
        return decorated_function
    return decorator


def api_key_required():
    """
    Decorator for routes that require API key authentication
    Used for server-to-server communication
    
    Expected header:
        X-API-Key: your-api-key-here
    """
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            # Extract API key from header
            api_key = request.headers.get('X-API-Key', None)
            
            if not api_key:
                return jsonify({'error': 'API key is missing'}), 401
            
            # Validate API key against configured key
            configured_api_key = current_app.config.get('EXTERNAL_API_KEY')
            
            if not configured_api_key:
                return jsonify({'error': 'API key authentication not configured'}), 500
            
            # Use constant-time comparison to prevent timing attacks
            if not secrets.compare_digest(api_key, configured_api_key):
                return jsonify({'error': 'Invalid API key'}), 401
            
            # Set external API flag
            g.is_external_api = True
            g.authenticated_via = 'api_key'
            
            # Call the actual route function
            return f(*args, **kwargs)
        
        return decorated_function
    return decorator


def auth_or_api_key_required(roles=None):
    """
    Decorator for routes that accept both JWT authentication and API key authentication
    Useful for endpoints that need to be accessed by both users and external servers
    
    Args:
        roles (list, optional): List of allowed roles for JWT authentication
        
    Example:
        @auth_or_api_key_required()  # Any authenticated user or valid API key
        @auth_or_api_key_required(roles=['admin'])  # Admin users or valid API key
    """
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            # Initialize flags
            g.is_external_api = False
            g.authenticated_via = None
            
            # Check for API key first
            api_key = request.headers.get('X-API-Key', None)
            
            if api_key:
                # Validate API key
                configured_api_key = current_app.config.get('EXTERNAL_API_KEY')
                
                if configured_api_key and secrets.compare_digest(api_key, configured_api_key):
                    # API key is valid
                    g.is_external_api = True
                    g.authenticated_via = 'api_key'
                    return f(*args, **kwargs)
                else:
                    return jsonify({'error': 'Invalid API key'}), 401
            
            # If no API key, check for JWT token
            token = AuthMiddleware.extract_token_from_header()
            
            if not token:
                return jsonify({'error': 'Authentication required (JWT token or API key)'}), 401
            
            # Check if token is blacklisted
            if is_token_blacklisted(token):
                return jsonify({'error': 'Token has been revoked'}), 401
            
            # Get user details from token
            user_data = AuthMiddleware.get_user_from_token(token)
            
            if not user_data:
                return jsonify({'error': 'Invalid or expired token'}), 401
            
            # Check for errors in user_data
            if 'error' in user_data:
                return jsonify({'error': user_data['error']}), 401
            
            # Check role-based access if roles are specified
            if roles:
                if user_data['role'] not in roles:
                    return jsonify({
                        'error': f'Access denied. Required roles: {", ".join(roles)}'
                    }), 403
            
            # Store user data in Flask's g object for access in route
            g.current_user = user_data
            g.current_user_id = user_data['id']
            g.current_token = token
            g.authenticated_via = 'jwt'
            
            # Call the actual route function
            return f(*args, **kwargs)
        
        return decorated_function
    return decorator


def get_current_user():
    """
    Helper function to get the current authenticated user from g object
    
    Returns:
        dict: Current user data or None
    """
    return getattr(g, 'current_user', None)


def get_current_user_id():
    """
    Helper function to get the current authenticated user's ID
    
    Returns:
        int: Current user ID or None
    """
    return getattr(g, 'current_user_id', None)


def get_current_token():
    """
    Helper function to get the current JWT token
    
    Returns:
        str: Current JWT token or None
    """
    return getattr(g, 'current_token', None)


# Additional utility functions

def is_admin():
    """
    Check if current user is an admin
    
    Returns:
        bool: True if user is admin, False otherwise
    """
    user = get_current_user()
    return user and user.get('role') == 'admin'


def is_artist():
    """
    Check if current user is an artist
    
    Returns:
        bool: True if user is artist, False otherwise
    """
    user = get_current_user()
    return user and user.get('role') == 'artist'


def is_client():
    """
    Check if current user is a client
    
    Returns:
        bool: True if user is client, False otherwise
    """
    user = get_current_user()
    return user and user.get('role') == 'client'


def has_role(role):
    """
    Check if current user has a specific role
    
    Args:
        role (str): Role to check
        
    Returns:
        bool: True if user has the role, False otherwise
    """
    user = get_current_user()
    return user and user.get('role') == role


def has_any_role(roles):
    """
    Check if current user has any of the specified roles
    
    Args:
        roles (list): List of roles to check
        
    Returns:
        bool: True if user has any of the roles, False otherwise
    """
    user = get_current_user()
    return user and user.get('role') in roles


class TokenValidator:
    """
    Additional token validation utilities
    """
    
    @staticmethod
    def is_access_token(token):
        """
        Check if token is an access token
        
        Args:
            token (str): JWT token
            
        Returns:
            bool: True if access token, False otherwise
        """
        try:
            payload = jwt.decode(
                token,
                current_app.config['SECRET_KEY'],
                algorithms=["HS256"]
            )
            return payload.get('type') == 'access'
        except:
            return False
    
    @staticmethod
    def is_refresh_token(token):
        """
        Check if token is a refresh token
        
        Args:
            token (str): JWT token
            
        Returns:
            bool: True if refresh token, False otherwise
        """
        try:
            payload = jwt.decode(
                token,
                current_app.config['SECRET_KEY'],
                algorithms=["HS256"]
            )
            return payload.get('type') == 'refresh'
        except:
            return False
    
    @staticmethod
    def get_token_expiry(token):
        """
        Get token expiration time
        
        Args:
            token (str): JWT token
            
        Returns:
            datetime: Token expiration time or None
        """
        try:
            payload = jwt.decode(
                token,
                current_app.config['SECRET_KEY'],
                algorithms=["HS256"]
            )
            exp = payload.get('exp')
            if exp:
                return datetime.fromtimestamp(exp)
            return None
        except:
            return None
    
    @staticmethod
    def is_token_expired(token):
        """
        Check if token is expired
        
        Args:
            token (str): JWT token
            
        Returns:
            bool: True if expired, False otherwise
        """
        try:
            jwt.decode(
                token,
                current_app.config['SECRET_KEY'],
                algorithms=["HS256"]
            )
            return False
        except jwt.ExpiredSignatureError:
            return True
        except:
            return True


def api_key_required(f):
    """
    Decorator for API key authentication (for external server-to-server communication)
    
    Usage:
        @api_key_required
        def my_route():
            pass
    
    Expects API key in header: X-API-Key: your-api-key
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        api_key = request.headers.get('X-API-Key')
        
        if not api_key:
            return jsonify({'error': 'API key is required'}), 401
        
        expected_api_key = current_app.config.get('EXTERNAL_API_KEY')
        
        if api_key != expected_api_key:
            return jsonify({'error': 'Invalid API key'}), 401
        
        return f(*args, **kwargs)
    
    return decorated_function
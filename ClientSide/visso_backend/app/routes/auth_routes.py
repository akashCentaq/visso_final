from flask import Blueprint, request, jsonify
from app.controllers.auth_controller import (
    login_user,
    logout_user,
    refresh_access_token,
    get_current_user_info
)
from functools import wraps
import jwt
from flask import current_app

auth_bp = Blueprint('auth', __name__)


def token_required(f):
    """
    Decorator to protect routes that require authentication
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        
        # Get token from header
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            try:
                token = auth_header.split(" ")[1]  # Bearer <token>
            except IndexError:
                return jsonify({'error': 'Invalid token format'}), 401
        
        if not token:
            return jsonify({'error': 'Token is missing'}), 401
        
        try:
            # Decode token
            data = jwt.decode(
                token, 
                current_app.config['SECRET_KEY'], 
                algorithms=["HS256"]
            )
            current_user_id = data['user_id']
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token has expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid token'}), 401
        
        return f(current_user_id, *args, **kwargs)
    
    return decorated


@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Login user with email and password
    
    Request body:
    {
        "email": "user@example.com",
        "password": "password123"
    }
    """
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data or 'email' not in data or 'password' not in data:
            return jsonify({'error': 'Email and password are required'}), 400
        
        result = login_user(data['email'], data['password'])
        
        if result:
            return jsonify({
                'message': 'Login successful',
                'access_token': result['access_token'],
                'refresh_token': result['refresh_token'],
                'user': result['user']
            }), 200
        
        return jsonify({'error': 'Invalid email or password'}), 401
        
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/logout', methods=['POST'])
@token_required
def logout(current_user_id):
    """
    Logout user (invalidate tokens)
    
    Headers:
    Authorization: Bearer <access_token>
    """
    try:
        token = request.headers['Authorization'].split(" ")[1]
        
        success = logout_user(current_user_id, token)
        
        if success:
            return jsonify({'message': 'Logout successful'}), 200
        
        return jsonify({'error': 'Logout failed'}), 400
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/refresh', methods=['POST'])
def refresh_token():
    """
    Refresh access token using refresh token
    
    Request body:
    {
        "refresh_token": "refresh_token_here"
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'refresh_token' not in data:
            return jsonify({'error': 'Refresh token is required'}), 400
        
        result = refresh_access_token(data['refresh_token'])
        
        if result:
            return jsonify({
                'message': 'Token refreshed successfully',
                'access_token': result['access_token']
            }), 200
        
        return jsonify({'error': 'Invalid or expired refresh token'}), 401
        
    except jwt.ExpiredSignatureError:
        return jsonify({'error': 'Refresh token has expired'}), 401
    except jwt.InvalidTokenError:
        return jsonify({'error': 'Invalid refresh token'}), 401
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/me', methods=['GET'])
@token_required
def get_current_user(current_user_id):
    """
    Get current authenticated user information
    
    Headers:
    Authorization: Bearer <access_token>
    """
    try:
        user = get_current_user_info(current_user_id)
        
        if user:
            return jsonify(user), 200
        
        return jsonify({'error': 'User not found'}), 404
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/verify', methods=['GET'])
@token_required
def verify_token(current_user_id):
    """
    Verify if token is valid
    
    Headers:
    Authorization: Bearer <access_token>
    """
    return jsonify({
        'valid': True,
        'user_id': current_user_id
    }), 200


@auth_bp.route('/change-password', methods=['POST'])
@token_required
def change_password(current_user_id):
    """
    Change user password
    
    Headers:
    Authorization: Bearer <access_token>
    
    Request body:
    {
        "old_password": "current_password",
        "new_password": "new_password"
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'old_password' not in data or 'new_password' not in data:
            return jsonify({'error': 'Old password and new password are required'}), 400
        
        from app.controllers.auth_controller import change_user_password
        
        success = change_user_password(
            current_user_id, 
            data['old_password'], 
            data['new_password']
        )
        
        if success:
            return jsonify({'message': 'Password changed successfully'}), 200
        
        return jsonify({'error': 'Invalid old password'}), 401
        
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500
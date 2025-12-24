from flask import Blueprint, request, jsonify
from app.controllers.user_controller import (
    fetch_all_users,
    fetch_user_by_id,
    add_user,
    modify_user,
    remove_user
)
from app.middleware.auth_middleware import (
    auth_required,
    auth_or_api_key_required,
    api_key_required
)

user_bp = Blueprint('user', __name__)


@user_bp.route('/', methods=['GET'])
@auth_or_api_key_required()
def list_users():
    """Get all users (accessible via JWT or API key)"""
    try:
        users = fetch_all_users()
        return jsonify({'users': users}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@user_bp.route('/<int:user_id>', methods=['GET'])
@auth_or_api_key_required()
def get_user(user_id):
    """Get a specific user (accessible via JWT or API key)"""
    try:
        user = fetch_user_by_id(user_id)
        if user:
            return jsonify(user), 200
        return jsonify({'error': 'User not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@user_bp.route('/', methods=['POST'])
@auth_or_api_key_required(roles=['admin'])
def create_user():
    """Create a new user (accessible via JWT for admin users or API key)"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['email', 'password', 'role']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        user = add_user(data)
        return jsonify({
            'message': 'User created successfully',
            'user': user
        }), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@user_bp.route('/<int:user_id>', methods=['PUT'])
@auth_or_api_key_required(roles=['admin'])
def update_user(user_id):
    """Update a user (accessible via JWT for admin users or API key)"""
    try:
        data = request.get_json()
        user = modify_user(user_id, data)
        
        if user:
            return jsonify({
                'message': 'User updated successfully',
                'user': user
            }), 200
        return jsonify({'error': 'User not found'}), 404
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@user_bp.route('/<int:user_id>', methods=['DELETE'])
@auth_or_api_key_required(roles=['admin'])
def delete_user(user_id):
    """Delete a user (accessible via JWT for admin users or API key)"""
    try:
        success = remove_user(user_id)
        
        if success:
            return jsonify({'message': 'User deleted successfully'}), 200
        return jsonify({'error': 'User not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@user_bp.route('/<int:user_id>/activate', methods=['PATCH'])
@auth_or_api_key_required(roles=['admin'])
def activate_user(user_id):
    """Activate a user account (accessible via JWT for admin users or API key)"""
    try:
        user = modify_user(user_id, {'is_active': True})
        
        if user:
            return jsonify({
                'message': 'User activated successfully',
                'user': user
            }), 200
        return jsonify({'error': 'User not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@user_bp.route('/<int:user_id>/deactivate', methods=['PATCH'])
@auth_or_api_key_required(roles=['admin'])
def deactivate_user(user_id):
    """Deactivate a user account (accessible via JWT for admin users or API key)"""
    try:
        user = modify_user(user_id, {'is_active': False})
        
        if user:
            return jsonify({
                'message': 'User deactivated successfully',
                'user': user
            }), 200
        return jsonify({'error': 'User not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@user_bp.route('/role/<role>', methods=['GET'])
@auth_or_api_key_required()
def get_users_by_role(role):
    """Get users by role (client, artist, admin) (accessible via JWT or API key)"""
    try:
        users = fetch_all_users(role=role)
        return jsonify({'users': users}), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500
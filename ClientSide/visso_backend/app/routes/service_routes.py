from flask import Blueprint, request, jsonify
from app.controllers.service_controller import (
    fetch_all_services,
    fetch_service_by_id,
    fetch_service_by_unique_id,
    add_service,
    modify_service,
    remove_service
)
from app.middleware.auth_middleware import auth_required, get_current_user_id, get_current_user, api_key_required

service_bp = Blueprint('service', __name__)


@service_bp.route('/', methods=['GET'])
@auth_required(roles=['admin', 'client', 'artist'])  # All authenticated users can view services
def list_services():
    """
    Get all services with optional filters
    
    Query Parameters:
        - search: Search by service name or unique ID
        - creator_id: Filter by creator user ID
    """
    try:
        search_query = request.args.get('search')
        creator_id = request.args.get('creator_id', type=int)
        
        services = fetch_all_services(
            search_query=search_query,
            creator_id=creator_id
        )
        return jsonify({'services': services}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@service_bp.route('/<int:service_id>', methods=['GET'])
@auth_required(roles=['admin', 'client', 'artist'])
def get_service(service_id):
    """Get a specific service by ID"""
    try:
        service = fetch_service_by_id(service_id)
        
        if not service:
            return jsonify({'error': 'Service not found'}), 404
        
        return jsonify(service), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@service_bp.route('/unique/<service_unique_id>', methods=['GET'])
@auth_required(roles=['admin', 'client', 'artist'])
def get_service_by_unique_id(service_unique_id):
    """Get a specific service by unique ID"""
    try:
        service = fetch_service_by_unique_id(service_unique_id)
        
        if not service:
            return jsonify({'error': 'Service not found'}), 404
        
        return jsonify(service), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@service_bp.route('/', methods=['POST'])
@auth_required(roles=['admin'])  # Only admins can create services
def create_service():
    """
    Create a new service
    
    Request body:
    {
        "service_name": "Logo Design",
        "service_unique_id": "SRV-000001" (optional, auto-generated if not provided)
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Get current user ID as creator
        current_user_id = get_current_user_id()
        data['created_by'] = current_user_id
        
        service = add_service(data)
        return jsonify({
            'message': 'Service created successfully',
            'service': service
        }), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@service_bp.route('/<int:service_id>', methods=['PUT'])
@auth_required(roles=['admin'])  # Only admins can update services
def update_service(service_id):
    """
    Update a service
    
    Request body can include:
    {
        "service_name": "Updated Service Name",
        "service_unique_id": "SRV-000002"
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        service = modify_service(service_id, data)
        
        if service:
            return jsonify({
                'message': 'Service updated successfully',
                'service': service
            }), 200
        return jsonify({'error': 'Service not found'}), 404
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@service_bp.route('/<int:service_id>', methods=['DELETE'])
@auth_required(roles=['admin'])  # Only admins can delete services
def delete_service(service_id):
    """Delete a service"""
    try:
        success = remove_service(service_id)
        
        if success:
            return jsonify({'message': 'Service deleted successfully'}), 200
        return jsonify({'error': 'Service not found'}), 404
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@service_bp.route('/search', methods=['GET'])
@auth_required(roles=['admin', 'client', 'artist'])
def search_services():
    """
    Search services by name or unique ID
    
    Query Parameters:
        - q: Search query
    """
    try:
        search_query = request.args.get('q')
        
        if not search_query:
            return jsonify({'error': 'Search query parameter "q" is required'}), 400
        
        services = fetch_all_services(search_query=search_query)
        return jsonify({'services': services}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================================
# EXTERNAL API ROUTES (API Key Authentication)
# Note: External routes use service_unique_id as the primary identifier
# ============================================================================

@service_bp.route('/external', methods=['POST'])
@api_key_required
def create_service_external():
    """
    Create a new service from external server (no JWT token required)
    
    Authentication: Requires X-API-Key header
    
    Request body:
    {
        "service_name": "Logo Design",
        "service_unique_id": "SRV-000001" (optional, auto-generated if not provided),
        "created_by": 1 (optional, user ID of creator - will be created as admin if doesn't exist)
    }
    
    Response includes the service_unique_id for future operations
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # If created_by is provided, ensure the user exists (create as admin if not)
        if 'created_by' in data and data['created_by']:
            from app.services.user_service import create_admin_user_if_not_exists
            user = create_admin_user_if_not_exists(data['created_by'])
            data['created_by'] = user.id
        else:
            # If not provided, set to None
            data['created_by'] = None
        
        service = add_service(data)
        return jsonify({
            'message': 'Service created successfully',
            'service': service
        }), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@service_bp.route('/external/<service_unique_id>', methods=['PUT'])
@api_key_required
def update_service_external(service_unique_id):
    """
    Update a service from external server using service_unique_id
    
    Authentication: Requires X-API-Key header
    
    URL Parameter:
        service_unique_id: The unique service ID (e.g., "SRV-000001")
    
    Request body can include:
    {
        "service_name": "Updated Service Name",
        "service_unique_id": "SRV-000002"  (optional, to change the unique ID)
    }
    
    Note: Either field can be updated independently or both together
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # First, fetch the service by unique ID to get its numeric ID
        service = fetch_service_by_unique_id(service_unique_id)
        
        if not service:
            return jsonify({'error': f'Service with unique ID {service_unique_id} not found'}), 404
        
        # Update using the numeric ID
        updated_service = modify_service(service['id'], data)
        
        if updated_service:
            return jsonify({
                'message': 'Service updated successfully',
                'service': updated_service
            }), 200
        return jsonify({'error': 'Service update failed'}), 500
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@service_bp.route('/external/<service_unique_id>', methods=['DELETE'])
@api_key_required
def delete_service_external(service_unique_id):
    """
    Delete a service from external server using service_unique_id
    
    Authentication: Requires X-API-Key header
    
    URL Parameter:
        service_unique_id: The unique service ID (e.g., "SRV-000001")
    
    Note: Services with associated orders cannot be deleted
    """
    try:
        # First, fetch the service by unique ID to get its numeric ID
        service = fetch_service_by_unique_id(service_unique_id)
        
        if not service:
            return jsonify({'error': f'Service with unique ID {service_unique_id} not found'}), 404
        
        # Delete using the numeric ID
        success = remove_service(service['id'])
        
        if success:
            return jsonify({
                'message': 'Service deleted successfully',
                'service_unique_id': service_unique_id
            }), 200
        return jsonify({'error': 'Service deletion failed'}), 500
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@service_bp.route('/external/<service_unique_id>', methods=['GET'])
@api_key_required
def get_service_external(service_unique_id):
    """
    Get a service from external server using service_unique_id
    
    Authentication: Requires X-API-Key header
    
    URL Parameter:
        service_unique_id: The unique service ID (e.g., "SRV-000001")
    
    This endpoint allows external servers to retrieve service details
    """
    try:
        service = fetch_service_by_unique_id(service_unique_id)
        
        if not service:
            return jsonify({'error': f'Service with unique ID {service_unique_id} not found'}), 404
        
        return jsonify({
            'service': service
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
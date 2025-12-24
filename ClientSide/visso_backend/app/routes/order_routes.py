from flask import Blueprint, request, jsonify
from app.controllers.order_controller import (
    fetch_all_orders,
    fetch_order_by_id,
    fetch_order_by_order_number,
    add_order,
    modify_order,
    remove_order,
    assign_artist_to_order,
    change_order_status
)
from app.middleware.auth_middleware import ( auth_required, get_current_user_id , get_current_user, api_key_required )

order_bp = Blueprint('order', __name__)


@order_bp.route('/', methods=['GET'])
@auth_required(roles=['admin', 'client', 'artist'])  # All authenticated users
def list_orders():
    try:
        current_user_id = get_current_user_id()
        user_role = get_current_user().get('role')

        status = request.args.get('status')
        client_id = request.args.get('client_id', type=int)
        artist_id = request.args.get('artist_id', type=int)
        service_id = request.args.get('service_id', type=int)

        # Admins can use any filters
        if user_role == 'admin':
            pass  # allow all filters
        # Clients can only filter by their own client_id
        elif user_role == 'client':
            client_id = current_user_id  # force to their own
            artist_id = None  # artists don't see via client filter
        # Artists can only see their assigned orders
        elif user_role == 'artist':
            artist_id = current_user_id
            client_id = None

        orders = fetch_all_orders(
            status=status,
            client_id=client_id,
            artist_id=artist_id,
            service_id=service_id
        )
        return jsonify({'orders': orders}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@order_bp.route('/<int:order_id>', methods=['GET'])
@auth_required(roles=['admin', 'client', 'artist'])
def get_order(order_id):
    try:
        current_user = get_current_user()
        user_role = current_user['role']
        user_id = current_user['id']

        order_data = fetch_order_by_id(order_id)
        if not order_data:
            return jsonify({'error': 'Order not found'}), 404

        # Check ownership
        if user_role != 'admin':
            if user_role == 'client' and order_data['client_id'] != user_id:
                return jsonify({'error': 'Access denied'}), 403
            if user_role == 'artist' and order_data['assigned_artist_id'] != user_id:
                return jsonify({'error': 'Access denied'}), 403

        return jsonify(order_data), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@order_bp.route('/', methods=['POST'])
@auth_required(roles=['admin', 'client'])
def create_order():
    """
    Create a new order
    
    Request body:
    {
        "client_id": 1,
        "service_id": 1,  (REQUIRED)
        "description": "Order description",
        "reference_links": ["http://example.com"],
        "file_urls": ["https://storage.example.com/file.jpg"],
        "title": "Optional title",
        "priority": "medium",
        "deadline": "2024-12-31T23:59:59"
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Validate required fields
        if 'client_id' not in data:
            return jsonify({'error': 'Missing required field: client_id'}), 400
        
        if 'service_id' not in data:
            return jsonify({'error': 'Missing required field: service_id'}), 400
        
        order = add_order(data)
        return jsonify({
            'message': 'Order created successfully',
            'order': order
        }), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@order_bp.route('/<int:order_id>', methods=['PUT'])
@auth_required(roles=['admin', 'client'])
def update_order(order_id):
    """
    Update an order
    
    Request body can include:
    {
        "title": "Updated title",
        "description": "Updated description",
        "status": "in_progress",
        "priority": "high",
        "deadline": "2024-12-31T23:59:59",
        "service_id": 2
    }
    """
    try:
        data = request.get_json()
        order = modify_order(order_id, data)
        
        if order:
            return jsonify({
                'message': 'Order updated successfully',
                'order': order
            }), 200
        return jsonify({'error': 'Order not found'}), 404
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@order_bp.route('/<int:order_id>', methods=['DELETE'])
@auth_required(roles=['admin', 'client'])
def delete_order(order_id):
    """Delete an order"""
    try:
        success = remove_order(order_id)
        
        if success:
            return jsonify({'message': 'Order deleted successfully'}), 200
        return jsonify({'error': 'Order not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@order_bp.route('/<int:order_id>/assign', methods=['POST'])
@auth_required(roles=['admin'])
def assign_order(order_id):
    """
    Assign order to an artist
    
    Request body:
    {
        "artist_id": 2
    }
    """
    try:
        data = request.get_json()
        
        if 'artist_id' not in data:
            return jsonify({'error': 'Missing required field: artist_id'}), 400
        
        order = assign_artist_to_order(order_id, data['artist_id'])
        return jsonify({
            'message': 'Order assigned to artist successfully',
            'order': order
        }), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@order_bp.route('/<int:order_id>/status', methods=['PATCH'])
@auth_required(roles=['admin', 'client', 'artist'])
def update_order_status(order_id):
    """
    Update order status
    
    Request body:
    {
        "status": "in_progress",
        "notes": "Optional status change notes"
    }
    """
    try:
        data = request.get_json()
        
        if 'status' not in data:
            return jsonify({'error': 'Missing required field: status'}), 400
        
        order = change_order_status(
            order_id, 
            data['status'], 
            data.get('notes')
        )
        
        return jsonify({
            'message': 'Order status updated successfully',
            'order': order
        }), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@order_bp.route('/client/<int:client_id>', methods=['GET'])
@auth_required(roles=['admin', 'client'])
def get_client_orders(client_id):
    """Get all orders for a specific client"""
    try:
        orders = fetch_all_orders(client_id=client_id)
        return jsonify({'orders': orders}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@order_bp.route('/artist/<int:artist_id>', methods=['GET'])
@auth_required(roles=['admin', 'artist'])
def get_artist_orders(artist_id):
    """Get all orders assigned to a specific artist"""
    try:
        orders = fetch_all_orders(artist_id=artist_id)
        return jsonify({'orders': orders}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@order_bp.route('/status/<status>', methods=['GET'])
@auth_required(roles=['admin', 'client', 'artist'])
def get_orders_by_status(status):
    """Get all orders with a specific status"""
    try:
        orders = fetch_all_orders(status=status)
        return jsonify({'orders': orders}), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@order_bp.route('/service/<int:service_id>', methods=['GET'])
@auth_required(roles=['admin', 'client', 'artist'])
def get_orders_by_service(service_id):
    """Get all orders for a specific service"""
    try:
        orders = fetch_all_orders(service_id=service_id)
        return jsonify({'orders': orders}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@order_bp.route('/external/<order_number>/set-in-progress', methods=['POST'])
@api_key_required
def set_order_in_progress_external(order_number):
    """
    Set order status to 'in_progress' - External API access only
    
    This endpoint is designed for external server integrations using API key authentication.
    
    Request Headers:
        X-API-Key: your-api-key-here
    
    Request body (optional):
    {
        "notes": "Optional status change notes"
    }
    
    Response:
    {
        "message": "Order status updated to in_progress successfully",
        "order": { order details }
    }
    """
    try:
        data = request.get_json() if request.is_json else {}
        notes = data.get('notes', 'Status updated to in_progress via external API')
        
        # Fetch the order first to verify it exists
        order_data = fetch_order_by_order_number(order_number)
        if not order_data:
            return jsonify({'error': 'Order not found'}), 404
        
        # Update status to in_progress using the order ID from fetched data
        order = change_order_status(
            order_data['id'], 
            'in_progress', 
            notes
        )
        
        return jsonify({
            'message': 'Order status updated to in_progress successfully',
            'order': order
        }), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

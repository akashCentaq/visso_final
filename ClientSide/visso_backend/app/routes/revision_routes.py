# app/routes/revision_routes.py
from flask import Blueprint, request, jsonify
from app.controllers.revision_controller import (
    fetch_revision,
    fetch_revisions_for_order,
    fetch_revisions_for_advertisement,
    add_revision_request,
    change_revision_status,
    start_revision,
    finish_revision,
    cancel_revision_request,
    add_file_to_revision,
    add_link_to_revision,
    remove_revision_file,
    remove_revision_reference_link
)
from app.middleware.auth_middleware import auth_required, get_current_user

revision_bp = Blueprint('revision', __name__, url_prefix='/revisions')


@revision_bp.route('/order/<int:order_id>', methods=['GET'])
@auth_required(roles=['admin', 'client', 'artist'])
def list_by_order(order_id):
    """
    Get all revision requests for an order
    Query params:
        - status: optional filter by status (pending, in_progress, completed, cancelled)
    """
    status = request.args.get('status')
    revisions = fetch_revisions_for_order(order_id, status)
    return jsonify({'revisions': revisions}), 200


@revision_bp.route('/advertisement/<int:advertisement_id>', methods=['GET'])
@auth_required(roles=['admin', 'client', 'artist'])
def list_by_advertisement(advertisement_id):
    """Get all revision requests for a specific advertisement"""
    revisions = fetch_revisions_for_advertisement(advertisement_id)
    return jsonify({'revisions': revisions}), 200


@revision_bp.route('/<int:revision_id>', methods=['GET'])
@auth_required(roles=['admin', 'client', 'artist'])
def get_revision(revision_id):
    """Get a single revision request by ID"""
    revision = fetch_revision(revision_id)
    if not revision:
        return jsonify({'error': 'Revision request not found'}), 404
    return jsonify(revision), 200


@revision_bp.route('/advertisement/<int:advertisement_id>', methods=['POST'])
@auth_required(roles=['admin', 'client'])
def create_revision(advertisement_id):
    """
    Create a new revision request
    Body:
        - revision_notes: string (required) - Feedback and instructions
        - file_urls: array of strings (optional) - URLs of reference files
        - file_descriptions: object (optional) - Map of filename to description
        - reference_links: array of objects (optional) - [{url, description}]
    """
    user = get_current_user()
    data = request.get_json() or {}
    
    # Validate required fields
    if not data.get('revision_notes', '').strip():
        return jsonify({'error': 'Revision notes are required'}), 400
    
    try:
        revision = add_revision_request(advertisement_id, user['id'], data)
        return jsonify({
            'message': 'Revision request created successfully',
            'revision': revision
        }), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': 'Failed to create revision request'}), 500


@revision_bp.route('/<int:revision_id>/status', methods=['PATCH'])
@auth_required(roles=['admin', 'client', 'artist'])
def update_status(revision_id):
    """
    Update revision status
    Body:
        - status: string (required) - pending, in_progress, completed, cancelled
    """
    data = request.get_json() or {}
    status = data.get('status', '').strip()
    
    if not status:
        return jsonify({'error': 'Status is required'}), 400
    
    valid_statuses = ['pending', 'in_progress', 'completed', 'cancelled']
    if status not in valid_statuses:
        return jsonify({'error': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'}), 400
    
    try:
        revision = change_revision_status(revision_id, status)
        return jsonify({
            'message': 'Revision status updated',
            'revision': revision
        }), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 400


@revision_bp.route('/<int:revision_id>/start', methods=['POST'])
@auth_required(roles=['artist'])
def start_work(revision_id):
    """Mark a revision as in progress (artist starts working on it)"""
    user = get_current_user()
    
    try:
        revision = start_revision(revision_id, user['id'])
        return jsonify({
            'message': 'Revision marked as in progress',
            'revision': revision
        }), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 400


@revision_bp.route('/<int:revision_id>/complete', methods=['POST'])
@auth_required(roles=['artist'])
def complete_work(revision_id):
    """
    Mark a revision as completed after submitting new advertisement version
    Body:
        - new_advertisement_id: integer (required) - ID of the new version
    """
    data = request.get_json() or {}
    new_advertisement_id = data.get('new_advertisement_id')
    
    if not new_advertisement_id:
        return jsonify({'error': 'new_advertisement_id is required'}), 400
    
    try:
        revision = finish_revision(revision_id, new_advertisement_id)
        return jsonify({
            'message': 'Revision marked as completed',
            'revision': revision
        }), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 400


@revision_bp.route('/<int:revision_id>/cancel', methods=['POST'])
@auth_required(roles=['admin', 'client'])
def cancel_revision(revision_id):
    """Cancel a revision request"""
    user = get_current_user()
    
    try:
        revision = cancel_revision_request(revision_id, user['id'])
        return jsonify({
            'message': 'Revision request cancelled',
            'revision': revision
        }), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 400


@revision_bp.route('/<int:revision_id>/files', methods=['POST'])
@auth_required(roles=['admin', 'client'])
def add_file(revision_id):
    """
    Add a file to an existing revision request
    Body:
        - file_name: string (required)
        - storage_url: string (required)
        - file_type: string (optional)
        - file_size: integer (optional)
        - storage_key: string (optional)
        - description: string (optional)
    """
    user = get_current_user()
    data = request.get_json() or {}
    
    if not data.get('file_name') or not data.get('storage_url'):
        return jsonify({'error': 'file_name and storage_url are required'}), 400
    
    try:
        revision_file = add_file_to_revision(revision_id, user['id'], data)
        return jsonify({
            'message': 'File added to revision request',
            'file': revision_file
        }), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400


@revision_bp.route('/<int:revision_id>/reference-links', methods=['POST'])
@auth_required(roles=['admin', 'client'])
def add_reference_link(revision_id):
    """
    Add a reference link to an existing revision request
    Body:
        - url: string (required)
        - description: string (optional)
    """
    data = request.get_json() or {}
    
    if not data.get('url', '').strip():
        return jsonify({'error': 'URL is required'}), 400
    
    try:
        reference_link = add_link_to_revision(revision_id, data)
        return jsonify({
            'message': 'Reference link added to revision request',
            'link': reference_link
        }), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400


@revision_bp.route('/files/<int:file_id>', methods=['DELETE'])
@auth_required(roles=['admin', 'client'])
def delete_file(file_id):
    """Delete a revision file"""
    user = get_current_user()
    
    try:
        remove_revision_file(file_id, user['id'])
        return jsonify({'message': 'File deleted successfully'}), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 400


@revision_bp.route('/reference-links/<int:link_id>', methods=['DELETE'])
@auth_required(roles=['admin', 'client'])
def delete_reference_link(link_id):
    """Delete a revision reference link"""
    user = get_current_user()
    
    try:
        remove_revision_reference_link(link_id, user['id'])
        return jsonify({'message': 'Reference link deleted successfully'}), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
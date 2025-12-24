# app/routes/advertisement_routes.py
from flask import Blueprint, request, jsonify
from app.controllers.advertisement_controller import (
    fetch_advertisement,
    fetch_advertisements_for_order,
    add_advertisement,
    update_advertisement,
    submit_advertisement_version,
    revision_requested,
    approve_advertisement_version,
    reject_advertisement_version
)
from app.middleware.auth_middleware import auth_required, get_current_user

advertisement_bp = Blueprint('advertisement', __name__, url_prefix='/advertisements')


@advertisement_bp.route('/order/<int:order_id>', methods=['GET'])
@auth_required(roles=['admin', 'client', 'artist'])
def list_by_order(order_id):
    user = get_current_user()
    order = fetch_advertisements_for_order(order_id)  # You may want to validate access to order
    return jsonify({'advertisements': order}), 200


@advertisement_bp.route('/<int:adv_id>', methods=['GET'])
@auth_required(roles=['admin', 'client', 'artist'])
def get_advertisement(adv_id):
    adv = fetch_advertisement(adv_id)
    if not adv:
        return jsonify({'error': 'Advertisement not found'}), 404
    return jsonify(adv), 200


@advertisement_bp.route('/order/<int:order_id>', methods=['POST'])
@auth_required(roles=['artist', 'admin'])
def create_advertisement(order_id):
    user = get_current_user()
    data = request.get_json() or {}
    data.setdefault('file_urls', [])

    adv = add_advertisement(order_id, user['id'], data)
    return jsonify({'message': 'Advertisement created', 'advertisement': adv}), 201


@advertisement_bp.route('/<int:adv_id>/submit', methods=['POST'])
@auth_required(roles=['artist', 'admin'])
def submit(adv_id):
    user = get_current_user()
    adv = submit_advertisement_version(adv_id, user['id'])
    return jsonify({'message': 'Advertisement submitted', 'advertisement': adv}), 200


@advertisement_bp.route('/<int:adv_id>', methods=['PUT'])
@auth_required(roles=['artist', 'admin'])
def update_advertisement_route(adv_id):
    user = get_current_user()
    data = request.get_json() or {}
    adv = update_advertisement(adv_id, user['id'], data)
    return jsonify({'message': 'Advertisement updated', 'advertisement': adv}), 200


@advertisement_bp.route('/<int:adv_id>/revision', methods=['POST'])
@auth_required(roles=['admin', 'client'])
def request_revision_route(adv_id):
    data = request.get_json() or {}
    notes = data.get('notes', '').strip()
    if not notes:
        return jsonify({'error': 'Revision notes are required'}), 400

    user = get_current_user()
    requested_by = 'client' if user['role'] == 'client' else 'admin'

    adv = revision_requested(adv_id, notes, requested_by)
    return jsonify({'message': 'Revision requested', 'advertisement': adv}), 200


@advertisement_bp.route('/<int:adv_id>/approve', methods=['POST'])
@auth_required(roles=['admin', 'client'])
def approve(adv_id):
    adv = approve_advertisement_version(adv_id)
    return jsonify({'message': 'Advertisement approved', 'advertisement': adv}), 200


@advertisement_bp.route('/<int:adv_id>/reject', methods=['POST'])
@auth_required(roles=['admin', 'client'])
def reject(adv_id):
    data = request.get_json() or {}
    adv = reject_advertisement_version(adv_id, data.get('reason'))
    return jsonify({'message': 'Advertisement rejected', 'advertisement': adv}), 200
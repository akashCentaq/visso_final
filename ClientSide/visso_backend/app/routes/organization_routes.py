from flask import Blueprint, request, jsonify
from app.controllers.organization_controller import (
    fetch_all_organizations,
    fetch_organization_by_id,
    add_organization,
    modify_organization,
    remove_organization,
    add_organization_asset,
    fetch_organization_assets,
    fetch_organization_asset_by_id,
    remove_organization_asset
)
from app.middleware.auth_middleware import (
    auth_required,
    auth_or_api_key_required,
    api_key_required
)
from werkzeug.utils import secure_filename

organization_bp = Blueprint('organization', __name__)

# Allowed file extensions for organization assets
ALLOWED_ASSET_EXTENSIONS = {
    'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg',  # Images
    'pdf',  # Documents
    'doc', 'docx',  # Word
    'xls', 'xlsx',  # Excel
    'ppt', 'pptx',  # PowerPoint
    'txt', 'csv',  # Text
    'mp4', 'mov', 'avi', 'mkv',  # Video
    'mp3', 'wav', 'ogg',  # Audio
    'zip', 'rar', '7z',  # Archives
    'ai', 'psd', 'sketch', 'fig'  # Design files
}


@organization_bp.route('/', methods=['GET'])
@auth_or_api_key_required()
def list_organizations():
    """Get all organizations (accessible via JWT or API key)"""
    try:
        organizations = fetch_all_organizations()
        return jsonify({'organizations': organizations}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@organization_bp.route('/<int:organization_id>', methods=['GET'])
@auth_or_api_key_required()
def get_organization(organization_id):
    """Get a specific organization (accessible via JWT or API key)"""
    try:
        organization = fetch_organization_by_id(organization_id)
        if organization:
            return jsonify(organization), 200
        return jsonify({'error': 'Organization not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@organization_bp.route('/', methods=['POST'])
@auth_or_api_key_required(roles=['admin'])
def create_organization():
    """
    Create a new organization (accessible via JWT for admin users or API key)
    
    Request body:
    {
        "name": "Organization Name",
        "description": "Organization description",
        "contact_email": "contact@example.com",
        "contact_phone": "+1234567890",
        "address": "123 Main St, City, Country",
        "website": "https://example.com"
    }
    """
    try:
        data = request.get_json()
        
        # Validate required fields
        if 'name' not in data:
            return jsonify({'error': 'Missing required field: name'}), 400
        
        organization = add_organization(data)
        return jsonify({
            'message': 'Organization created successfully',
            'organization': organization
        }), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@organization_bp.route('/<int:organization_id>', methods=['PUT'])
@auth_or_api_key_required(roles=['admin'])
def update_organization(organization_id):
    """
    Update an organization (accessible via JWT for admin users or API key)
    
    Request body can include:
    {
        "name": "Updated name",
        "description": "Updated description",
        "contact_email": "newemail@example.com",
        "contact_phone": "+9876543210",
        "address": "New address",
        "website": "https://newwebsite.com",
        "is_active": true
    }
    """
    try:
        data = request.get_json()
        organization = modify_organization(organization_id, data)
        
        if organization:
            return jsonify({
                'message': 'Organization updated successfully',
                'organization': organization
            }), 200
        return jsonify({'error': 'Organization not found'}), 404
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@organization_bp.route('/<int:organization_id>', methods=['DELETE'])
@auth_or_api_key_required(roles=['admin'])
def delete_organization(organization_id):
    """Delete an organization (accessible via JWT for admin users or API key)"""
    try:
        success = remove_organization(organization_id)
        
        if success:
            return jsonify({'message': 'Organization deleted successfully'}), 200
        return jsonify({'error': 'Organization not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@organization_bp.route('/<int:organization_id>/activate', methods=['PATCH'])
@auth_or_api_key_required(roles=['admin'])
def activate_organization(organization_id):
    """Activate an organization (accessible via JWT for admin users or API key)"""
    try:
        organization = modify_organization(organization_id, {'is_active': True})
        
        if organization:
            return jsonify({
                'message': 'Organization activated successfully',
                'organization': organization
            }), 200
        return jsonify({'error': 'Organization not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@organization_bp.route('/<int:organization_id>/deactivate', methods=['PATCH'])
@auth_or_api_key_required(roles=['admin'])
def deactivate_organization(organization_id):
    """Deactivate an organization (accessible via JWT for admin users or API key)"""
    try:
        organization = modify_organization(organization_id, {'is_active': False})
        
        if organization:
            return jsonify({
                'message': 'Organization deactivated successfully',
                'organization': organization
            }), 200
        return jsonify({'error': 'Organization not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ==================== Organization Assets Routes ====================

@organization_bp.route('/<int:organization_id>/assets/upload', methods=['POST'])
@auth_or_api_key_required(roles=['client'])
def upload_organization_asset(organization_id):
    """
    Upload a new asset to an organization (accessible via JWT for admin users or API key)
    
    Expected form data:
    - file: The file to upload
    - asset_name: Name of the asset (optional, uses filename if not provided)
    - asset_category: Category (branding, document, media, template, other)
    - description: Asset description (optional)
    - is_public: 'true' or 'false' (optional, defaults to false)
    
    Returns:
        JSON response with uploaded asset details
    """
    try:
        # Check if file is present
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        # Check if file was actually selected
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Get current user from request context
        from flask import g
        uploaded_by = g.current_user.get('id') if hasattr(g, 'current_user') else None
        
        if not uploaded_by:
            return jsonify({'error': 'User authentication required'}), 401
        
        # Get form parameters
        asset_name = request.form.get('asset_name', file.filename)
        asset_category = request.form.get('asset_category', 'other')
        description = request.form.get('description', '')
        is_public = request.form.get('is_public', 'false').lower() == 'true'
        
        # Upload asset
        asset = add_organization_asset(
            organization_id=organization_id,
            file=file,
            asset_name=asset_name,
            asset_category=asset_category,
            description=description,
            is_public=is_public,
            uploaded_by=uploaded_by,
            allowed_extensions=ALLOWED_ASSET_EXTENSIONS
        )
        
        if asset:
            return jsonify({
                'message': 'Organization asset uploaded successfully',
                'asset': asset
            }), 201
        return jsonify({'error': 'Organization not found'}), 404
        
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@organization_bp.route('/<int:organization_id>/assets', methods=['GET'])
@auth_or_api_key_required()
def get_organization_assets(organization_id):
    """
    Get all assets for an organization (accessible via JWT or API key)
    
    Query parameters:
    - category: Filter by asset category (branding, document, media, template, other)
    - is_public: Filter by public/private status (true/false)
    """
    try:
        category = request.args.get('category')
        is_public = request.args.get('is_public')
        
        # Convert is_public to boolean if provided
        if is_public is not None:
            is_public = is_public.lower() == 'true'
        
        assets = fetch_organization_assets(organization_id, category=category, is_public=is_public)
        if assets is not None:
            return jsonify({
                'organization_id': organization_id,
                'assets': assets
            }), 200
        return jsonify({'error': 'Organization not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@organization_bp.route('/<int:organization_id>/assets/<int:asset_id>', methods=['GET'])
@auth_or_api_key_required()
def get_organization_asset(organization_id, asset_id):
    """Get a specific organization asset (accessible via JWT or API key)"""
    try:
        asset = fetch_organization_asset_by_id(organization_id, asset_id)
        if asset:
            return jsonify(asset), 200
        return jsonify({'error': 'Asset not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@organization_bp.route('/<int:organization_id>/assets/<int:asset_id>', methods=['DELETE'])
@auth_or_api_key_required(roles=['client'])
def delete_organization_asset(organization_id, asset_id):
    """Delete an organization asset (accessible via JWT for admin users or API key)"""
    try:
        success = remove_organization_asset(organization_id, asset_id)
        
        if success:
            return jsonify({'message': 'Organization asset deleted successfully'}), 200
        return jsonify({'error': 'Asset not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500
from app.models.organization_model import Organization, OrganizationAsset
from app.extensions import db
from app.services.upload_service import spaces_upload_service
from werkzeug.utils import secure_filename
from datetime import datetime
from typing import Optional


def get_all_organizations():
    """
    Retrieve all organizations from database
    
    Returns:
        list: List of Organization objects
    """
    return Organization.query.all()


def get_organization_by_id(organization_id):
    """
    Retrieve an organization by ID
    
    Args:
        organization_id (int): Organization ID
    
    Returns:
        Organization: Organization object or None if not found
    """
    return Organization.query.get(organization_id)


def get_organization_by_name(name):
    """
    Retrieve an organization by name
    
    Args:
        name (str): Organization name
    
    Returns:
        Organization: Organization object or None if not found
    """
    return Organization.query.filter_by(name=name).first()


def get_active_organizations():
    """
    Retrieve all active organizations
    
    Returns:
        list: List of active Organization objects
    """
    return Organization.query.filter_by(is_active=True).all()


def create_organization(data):
    """
    Create a new organization in the database
    
    Args:
        data (dict): Organization data containing:
            - name (str): Organization name
            - description (str, optional): Organization description
            - contact_email (str, optional): Contact email
            - contact_phone (str, optional): Contact phone
            - address (str, optional): Organization address
            - website (str, optional): Organization website
    
    Returns:
        Organization: Created organization object
    
    Raises:
        ValueError: If organization with name already exists
    """
    # Check if organization already exists
    existing_org = get_organization_by_name(data['name'])
    if existing_org:
        raise ValueError(f"Organization with name {data['name']} already exists")
    
    # Create new organization
    organization = Organization(
        name=data['name'],
        description=data.get('description'),
        contact_email=data.get('contact_email'),
        contact_phone=data.get('contact_phone'),
        address=data.get('address'),
        website=data.get('website'),
        is_active=data.get('is_active', True)
    )
    
    db.session.add(organization)
    db.session.commit()
    
    return organization


def update_organization(organization_id, data):
    """
    Update organization information
    
    Args:
        organization_id (int): Organization ID
        data (dict): Fields to update
    
    Returns:
        Organization: Updated organization object or None if not found
    
    Raises:
        ValueError: If name already exists for another organization
    """
    organization = get_organization_by_id(organization_id)
    
    if not organization:
        return None
    
    # Update name if provided and check uniqueness
    if 'name' in data and data['name'] != organization.name:
        existing_org = get_organization_by_name(data['name'])
        if existing_org:
            raise ValueError(f"Organization with name {data['name']} already exists")
        organization.name = data['name']
    
    # Update other fields
    if 'description' in data:
        organization.description = data['description']
    
    if 'contact_email' in data:
        organization.contact_email = data['contact_email']
    
    if 'contact_phone' in data:
        organization.contact_phone = data['contact_phone']
    
    if 'address' in data:
        organization.address = data['address']
    
    if 'website' in data:
        organization.website = data['website']
    
    if 'is_active' in data:
        organization.is_active = data['is_active']
    
    db.session.commit()
    
    return organization


def delete_organization(organization_id):
    """
    Delete an organization from the database
    
    Args:
        organization_id (int): Organization ID
    
    Returns:
        bool: True if deleted, False if not found
    """
    organization = get_organization_by_id(organization_id)
    
    if not organization:
        return False
    
    db.session.delete(organization)
    db.session.commit()
    
    return True


def activate_organization(organization_id):
    """
    Activate an organization
    
    Args:
        organization_id (int): Organization ID
    
    Returns:
        Organization: Updated organization object or None if not found
    """
    return update_organization(organization_id, {'is_active': True})


def deactivate_organization(organization_id):
    """
    Deactivate an organization
    
    Args:
        organization_id (int): Organization ID
    
    Returns:
        Organization: Updated organization object or None if not found
    """
    return update_organization(organization_id, {'is_active': False})


# ==================== Organization Assets Service Functions ====================

def upload_organization_asset(organization_id, file, asset_name, asset_category, description, is_public, uploaded_by, allowed_extensions):
    """
    Upload and create a new organization asset
    
    Args:
        organization_id (int): Organization ID
        file: File object from request
        asset_name (str): Asset name
        asset_category (str): Asset category
        description (str): Asset description
        is_public (bool): Public visibility
        uploaded_by (int): User ID who uploaded
        allowed_extensions (set): Set of allowed file extensions
    
    Returns:
        OrganizationAsset: Created asset object or None if organization not found
    
    Raises:
        ValueError: If validation fails or organization doesn't exist
    """
    # Check if organization exists
    organization = get_organization_by_id(organization_id)
    if not organization:
        raise ValueError(f"Organization with ID {organization_id} not found")
    
    # Validate file
    is_valid, error_message = spaces_upload_service.validate_file(
        file,
        allowed_extensions=allowed_extensions
    )
    
    if not is_valid:
        raise ValueError(error_message)
    
    # Generate file path: organizations/{org_id}/assets/{timestamp}_{filename}
    timestamp = datetime.utcnow().strftime('%Y%m%d_%H%M%S')
    safe_filename = secure_filename(file.filename)
    file_path = f"organizations/{organization_id}/assets/{timestamp}_{safe_filename}"
    
    # Prepare metadata
    metadata = {
        'organization-id': str(organization_id),
        'asset-name': asset_name,
        'asset-category': asset_category,
        'uploaded-by': str(uploaded_by),
    }
    
    # Upload file to Spaces
    upload_result = spaces_upload_service.upload_file(
        file=file,
        file_name=file_path,
        make_public=is_public,
        metadata=metadata
    )
    
    if not upload_result['success']:
        raise ValueError(f"File upload failed: {upload_result.get('error', 'Unknown error')}")
    
    # Create asset record in database
    asset = OrganizationAsset(
        organization_id=organization_id,
        asset_name=asset_name,
        asset_type=upload_result['contentType'],
        file_size=upload_result['fileSize'],
        storage_url=upload_result['fileUrl'],
        storage_key=file_path,
        uploaded_by=uploaded_by,
        asset_category=asset_category,
        description=description,
        is_public=is_public,
        version=1
    )
    
    db.session.add(asset)
    db.session.commit()
    
    return asset


def get_organization_assets(organization_id, category=None, is_public=None):
    """
    Retrieve all assets for an organization with optional filtering
    
    Args:
        organization_id (int): Organization ID
        category (str, optional): Filter by asset category
        is_public (bool, optional): Filter by public/private status
    
    Returns:
        list: List of OrganizationAsset objects or None if organization not found
    """
    # Check if organization exists
    organization = get_organization_by_id(organization_id)
    if not organization:
        return None
    
    # Build query
    query = OrganizationAsset.query.filter_by(organization_id=organization_id)
    
    # Apply filters
    if category:
        query = query.filter_by(asset_category=category)
    
    if is_public is not None:
        query = query.filter_by(is_public=is_public)
    
    # Order by created_at descending
    return query.order_by(OrganizationAsset.created_at.desc()).all()


def get_organization_asset_by_id(organization_id, asset_id):
    """
    Retrieve a specific organization asset
    
    Args:
        organization_id (int): Organization ID
        asset_id (int): Asset ID
    
    Returns:
        OrganizationAsset: Asset object or None if not found
    """
    return OrganizationAsset.query.filter_by(
        id=asset_id,
        organization_id=organization_id
    ).first()


def delete_organization_asset(organization_id, asset_id):
    """
    Delete an organization asset from both database and storage
    
    Args:
        organization_id (int): Organization ID
        asset_id (int): Asset ID
    
    Returns:
        bool: True if deleted, False if not found
    """
    asset = get_organization_asset_by_id(organization_id, asset_id)
    
    if not asset:
        return False
    
    # Delete from storage
    try:
        spaces_upload_service.delete_file(asset.storage_key)
    except Exception as e:
        # Log the error but continue with database deletion
        print(f"Warning: Failed to delete file from storage: {str(e)}")
    
    # Delete from database
    db.session.delete(asset)
    db.session.commit()
    
    return True
from app.services.organization_service import (
    get_all_organizations,
    get_organization_by_id,
    create_organization,
    update_organization,
    delete_organization,
    upload_organization_asset,
    get_organization_assets,
    get_organization_asset_by_id,
    delete_organization_asset
)


def fetch_all_organizations():
    """
    Fetch all organizations
    
    Returns:
        list: List of organization dictionaries
    """
    organizations = get_all_organizations()
    return [_format_organization(org) for org in organizations]


def fetch_organization_by_id(organization_id):
    """
    Fetch a single organization by ID
    
    Args:
        organization_id (int): Organization ID
    
    Returns:
        dict: Organization dictionary or None if not found
    """
    organization = get_organization_by_id(organization_id)
    
    if organization:
        return _format_organization_detailed(organization)
    return None


def add_organization(data):
    """
    Create a new organization with validation
    
    Args:
        data (dict): Organization data containing name and other fields
    
    Returns:
        dict: Created organization dictionary
    
    Raises:
        ValueError: If validation fails
    """
    # Validate required fields
    if 'name' not in data or not data['name']:
        raise ValueError("Missing required field: name")
    
    # Create organization through service
    organization = create_organization(data)
    
    return _format_organization_detailed(organization)


def modify_organization(organization_id, data):
    """
    Update organization information
    
    Args:
        organization_id (int): Organization ID
        data (dict): Fields to update
    
    Returns:
        dict: Updated organization dictionary or None if not found
    
    Raises:
        ValueError: If validation fails
    """
    organization = update_organization(organization_id, data)
    
    if organization:
        return _format_organization_detailed(organization)
    return None


def remove_organization(organization_id):
    """
    Delete an organization
    
    Args:
        organization_id (int): Organization ID
    
    Returns:
        bool: True if deleted, False if not found
    """
    return delete_organization(organization_id)


# ==================== Organization Assets Controller Functions ====================

def add_organization_asset(organization_id, file, asset_name, asset_category, description, is_public, uploaded_by, allowed_extensions):
    """
    Upload and add a new asset to an organization
    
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
        dict: Created asset dictionary or None if organization not found
    
    Raises:
        ValueError: If validation fails
    """
    # Validate required fields
    required_fields = ['asset_name', 'asset_category', 'uploaded_by']
    
    # Upload asset through service
    asset = upload_organization_asset(
        organization_id=organization_id,
        file=file,
        asset_name=asset_name,
        asset_category=asset_category,
        description=description,
        is_public=is_public,
        uploaded_by=uploaded_by,
        allowed_extensions=allowed_extensions
    )
    
    if asset:
        return _format_organization_asset(asset)
    return None


def fetch_organization_assets(organization_id, category=None, is_public=None):
    """
    Fetch all assets for an organization
    
    Args:
        organization_id (int): Organization ID
        category (str, optional): Filter by asset category
        is_public (bool, optional): Filter by public/private status
    
    Returns:
        list: List of asset dictionaries or None if organization not found
    """
    assets = get_organization_assets(organization_id, category=category, is_public=is_public)
    
    if assets is not None:
        return [_format_organization_asset(asset) for asset in assets]
    return None


def fetch_organization_asset_by_id(organization_id, asset_id):
    """
    Fetch a specific organization asset
    
    Args:
        organization_id (int): Organization ID
        asset_id (int): Asset ID
    
    Returns:
        dict: Asset dictionary or None if not found
    """
    asset = get_organization_asset_by_id(organization_id, asset_id)
    
    if asset:
        return _format_organization_asset(asset)
    return None


def remove_organization_asset(organization_id, asset_id):
    """
    Delete an organization asset
    
    Args:
        organization_id (int): Organization ID
        asset_id (int): Asset ID
    
    Returns:
        bool: True if deleted, False if not found
    """
    return delete_organization_asset(organization_id, asset_id)


def _format_organization(organization):
    """
    Format organization object for basic list view
    
    Args:
        organization (Organization): Organization model instance
    
    Returns:
        dict: Formatted organization data
    """
    return {
        'id': organization.id,
        'name': organization.name,
        'contact_email': organization.contact_email,
        'is_active': organization.is_active
    }


def _format_organization_detailed(organization):
    """
    Format organization object with detailed information
    
    Args:
        organization (Organization): Organization model instance
    
    Returns:
        dict: Formatted organization data with all fields
    """
    # FIX: Use .count() method properly for SQLAlchemy relationships
    users_count = 0
    orders_count = 0
    assets_count = 0
    
    try:
        if hasattr(organization, 'users'):
            users_count = organization.users.count()
    except:
        pass
    
    try:
        if hasattr(organization, 'orders'):
            orders_count = organization.orders.count()
    except:
        pass
    
    try:
        if hasattr(organization, 'assets'):
            assets_count = organization.assets.count()
    except:
        pass
    
    return {
        'id': organization.id,
        'name': organization.name,
        'description': organization.description,
        'contact_email': organization.contact_email,
        'contact_phone': organization.contact_phone,
        'address': organization.address,
        'website': organization.website,
        'is_active': organization.is_active,
        'created_at': organization.created_at.isoformat() if organization.created_at else None,
        'updated_at': organization.updated_at.isoformat() if organization.updated_at else None,
        # Include relationship counts
        'users_count': users_count,
        'orders_count': orders_count,
        'assets_count': assets_count,
    }


def _format_organization_asset(asset):
    """
    Format organization asset object
    
    Args:
        asset (OrganizationAsset): OrganizationAsset model instance
    
    Returns:
        dict: Formatted asset data
    """
    return {
        'id': asset.id,
        'organization_id': asset.organization_id,
        'asset_name': asset.asset_name,
        'asset_type': asset.asset_type,
        'file_size': asset.file_size,
        'storage_url': asset.storage_url,
        'storage_key': asset.storage_key,
        'uploaded_by': asset.uploaded_by,
        'asset_category': asset.asset_category,
        'description': asset.description,
        'is_public': asset.is_public,
        'version': asset.version,
        'created_at': asset.created_at.isoformat() if asset.created_at else None,
        'updated_at': asset.updated_at.isoformat() if asset.updated_at else None,
    }
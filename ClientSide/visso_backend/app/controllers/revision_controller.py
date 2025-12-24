# app/controllers/revision_controller.py
from app.services.revision_service import (
    get_revision_by_id,
    get_revisions_by_order,
    get_revisions_by_advertisement,
    get_revisions_by_status,
    create_revision_request,
    update_revision_status,
    mark_revision_in_progress,
    complete_revision,
    cancel_revision,
    add_revision_file,
    add_revision_reference_link,
    delete_revision_file,
    delete_revision_reference_link
)


def _format_revision_file(file):
    """Format revision file for API response"""
    return {
        'id': file.id,
        'file_name': file.file_name,
        'file_type': file.file_type,
        'file_size': file.file_size,
        'storage_url': file.storage_url,
        'storage_key': file.storage_key,
        'description': file.description,
        'uploaded_by': file.uploaded_by,
        'uploader_name': file.uploader.full_name if file.uploader else None,
        'created_at': file.created_at.isoformat() if file.created_at else None
    }


def _format_revision_reference_link(link):
    """Format revision reference link for API response"""
    return {
        'id': link.id,
        'url': link.url,
        'description': link.description,
        'created_at': link.created_at.isoformat() if link.created_at else None
    }


def _format_revision(revision):
    """Format revision request for API response"""
    return {
        'id': revision.id,
        'order_id': revision.order_id,
        'advertisement_id': revision.advertisement_id,
        'requested_by': revision.requested_by,
        'requester_name': revision.requester.full_name if revision.requester else None,
        'requester_role': revision.requester.role if revision.requester else None,
        'revision_notes': revision.revision_notes,
        'for_version': revision.for_version,
        'next_version': revision.next_version,
        'status': revision.status,
        'created_at': revision.created_at.isoformat() if revision.created_at else None,
        'completed_at': revision.completed_at.isoformat() if revision.completed_at else None,
        'files': [_format_revision_file(f) for f in revision.revision_files],
        'reference_links': [_format_revision_reference_link(link) for link in revision.revision_reference_links]
    }


def fetch_revision(revision_id):
    """Get a single revision request"""
    revision = get_revision_by_id(revision_id)
    return _format_revision(revision) if revision else None


def fetch_revisions_for_order(order_id, status=None):
    """Get all revision requests for an order, optionally filtered by status"""
    if status:
        revisions = get_revisions_by_status(order_id, status)
    else:
        revisions = get_revisions_by_order(order_id)
    return [_format_revision(rev) for rev in revisions]


def fetch_revisions_for_advertisement(advertisement_id):
    """Get all revision requests for a specific advertisement"""
    revisions = get_revisions_by_advertisement(advertisement_id)
    return [_format_revision(rev) for rev in revisions]


def add_revision_request(advertisement_id, user_id, data):
    """Create a new revision request"""
    revision = create_revision_request(advertisement_id, user_id, data)
    return _format_revision(revision)


def change_revision_status(revision_id, status):
    """Update revision status"""
    revision = update_revision_status(revision_id, status)
    return _format_revision(revision)


def start_revision(revision_id, artist_id):
    """Mark revision as in progress"""
    revision = mark_revision_in_progress(revision_id, artist_id)
    return _format_revision(revision)


def finish_revision(revision_id, new_advertisement_id):
    """Mark revision as completed"""
    revision = complete_revision(revision_id, new_advertisement_id)
    return _format_revision(revision)


def cancel_revision_request(revision_id, user_id):
    """Cancel a revision request"""
    revision = cancel_revision(revision_id, user_id)
    return _format_revision(revision)


def add_file_to_revision(revision_id, user_id, file_data):
    """Add a file to a revision request"""
    revision_file = add_revision_file(revision_id, user_id, file_data)
    return _format_revision_file(revision_file)


def add_link_to_revision(revision_id, link_data):
    """Add a reference link to a revision request"""
    reference_link = add_revision_reference_link(revision_id, link_data)
    return _format_revision_reference_link(reference_link)


def remove_revision_file(file_id, user_id):
    """Delete a revision file"""
    return delete_revision_file(file_id, user_id)


def remove_revision_reference_link(link_id, user_id):
    """Delete a revision reference link"""
    return delete_revision_reference_link(link_id, user_id)
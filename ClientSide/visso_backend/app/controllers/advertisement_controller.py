# app/controllers/advertisement_controller.py
from app.services.advertisement_service import (
    get_advertisement_by_id,
    get_advertisements_by_order,
    create_advertisement,
    update_advertisement_details,
    submit_advertisement,
    request_revision,
    approve_advertisement,
    reject_advertisement
)


def _format_advertisement_file(file):
    return {
        'id': file.id,
        'file_name': file.file_name,
        'file_type': file.file_type,
        'file_size': file.file_size,
        'storage_url': file.storage_url,
        'thumbnail_url': file.thumbnail_url,
        'is_primary': file.is_primary,
        'created_at': file.created_at.isoformat() if file.created_at else None
    }


def _format_advertisement(adv):
    return {
        'id': adv.id,
        'order_id': adv.order_id,
        'artist_id': adv.artist_id,
        'artist_name': adv.artist.full_name if adv.artist else None,
        'version_number': adv.version_number,
        'title': adv.title,
        'description': adv.description,
        'status': adv.status,
        'is_final': adv.is_final,
        'submitted_at': adv.submitted_at.isoformat() if adv.submitted_at else None,
        'approved_at': adv.approved_at.isoformat() if adv.approved_at else None,
        'created_at': adv.created_at.isoformat(),
        'updated_at': adv.updated_at.isoformat(),
        'files': [_format_advertisement_file(f) for f in adv.advertisement_files],
        'revision_requests': [
            {
                'id': r.id,
                'notes': r.revision_notes,
                'requested_by': r.requested_by,
                'created_at': r.created_at.isoformat()
            }
            for r in adv.revision_requests
        ]
    }


def fetch_advertisement(adv_id):
    adv = get_advertisement_by_id(adv_id)
    return _format_advertisement(adv) if adv else None


def fetch_advertisements_for_order(order_id):
    advs = get_advertisements_by_order(order_id)
    return [_format_advertisement(adv) for adv in advs]


def add_advertisement(order_id, artist_id, data):
    adv = create_advertisement(order_id, artist_id, data)
    return _format_advertisement(adv)


def update_advertisement(adv_id, artist_id, data):
    adv = update_advertisement_details(adv_id, artist_id, data)
    return _format_advertisement(adv)


def submit_advertisement_version(adv_id, artist_id):
    adv = submit_advertisement(adv_id, artist_id)
    return _format_advertisement(adv)


def revision_requested(adv_id, notes, requested_by):
    adv = request_revision(adv_id, notes, requested_by)
    return _format_advertisement(adv)


def approve_advertisement_version(adv_id):
    adv = approve_advertisement(adv_id)
    return _format_advertisement(adv)


def reject_advertisement_version(adv_id, reason=None):
    adv = reject_advertisement(adv_id, reason)
    return _format_advertisement(adv)
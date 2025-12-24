from datetime import datetime
from app.extensions import db

class RevisionRequest(db.Model):
    __tablename__ = "revision_requests"

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False, index=True)
    advertisement_id = db.Column(db.Integer, db.ForeignKey('advertisements.id'), nullable=False, index=True)
    requested_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    revision_notes = db.Column(db.Text, nullable=False)
    for_version = db.Column(db.Integer, nullable=False)
    next_version = db.Column(db.Integer, nullable=False)
    status = db.Column(
        db.Enum('pending', 'in_progress', 'completed', 'cancelled', name='revision_status'),
        default='pending',
        index=True
    )
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    completed_at = db.Column(db.DateTime)

    # Relationships
    order = db.relationship('Order', back_populates='revision_requests')
    advertisement = db.relationship('Advertisement', back_populates='revision_requests')
    requester = db.relationship('User', back_populates='revision_requests')
    revision_files = db.relationship('RevisionFile', back_populates='revision_request', cascade='all, delete-orphan')
    revision_reference_links = db.relationship('RevisionReferenceLink', back_populates='revision_request', cascade='all, delete-orphan')

    def __repr__(self):
        return f'<RevisionRequest {self.id} for Order {self.order_id}>'


class RevisionFile(db.Model):
    __tablename__ = "revision_files"

    id = db.Column(db.Integer, primary_key=True)
    revision_request_id = db.Column(db.Integer, db.ForeignKey('revision_requests.id'), nullable=False, index=True)
    file_name = db.Column(db.String(255), nullable=False)
    file_type = db.Column(db.String(50))
    file_size = db.Column(db.BigInteger)
    storage_url = db.Column(db.Text, nullable=False)
    storage_key = db.Column(db.String(500), nullable=False)
    description = db.Column(db.String(500))
    uploaded_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    revision_request = db.relationship('RevisionRequest', back_populates='revision_files')
    uploader = db.relationship('User', back_populates='revision_files')

    def __repr__(self):
        return f'<RevisionFile {self.file_name}>'


class RevisionReferenceLink(db.Model):
    __tablename__ = "revision_reference_links"

    id = db.Column(db.Integer, primary_key=True)
    revision_request_id = db.Column(db.Integer, db.ForeignKey('revision_requests.id'), nullable=False, index=True)
    url = db.Column(db.Text, nullable=False)
    description = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    revision_request = db.relationship('RevisionRequest', back_populates='revision_reference_links')

    def __repr__(self):
        return f'<RevisionReferenceLink {self.id}>'
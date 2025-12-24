from app.extensions import db
from datetime import datetime

class Advertisement(db.Model):
    __tablename__ = "advertisements"

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False, index=True)
    artist_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    version_number = db.Column(db.Integer, default=1, index=True)
    title = db.Column(db.String(255))
    description = db.Column(db.Text)
    status = db.Column(
        db.Enum('draft', 'submitted', 'revision_requested', 'approved', 'rejected', name='advertisement_status'),
        default='draft',
        index=True
    )
    is_final = db.Column(db.Boolean, default=False, index=True)
    submitted_at = db.Column(db.DateTime)
    approved_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    order = db.relationship('Order', back_populates='advertisements')
    artist = db.relationship('User', back_populates='advertisements')
    advertisement_files = db.relationship('AdvertisementFile', back_populates='advertisement', cascade='all, delete-orphan')
    revision_requests = db.relationship('RevisionRequest', back_populates='advertisement', cascade='all, delete-orphan')

    def __repr__(self):
        return f'<Advertisement v{self.version_number} for Order {self.order_id}>'


class AdvertisementFile(db.Model):
    __tablename__ = "advertisement_files"

    id = db.Column(db.Integer, primary_key=True)
    advertisement_id = db.Column(db.Integer, db.ForeignKey('advertisements.id'), nullable=False, index=True)
    file_name = db.Column(db.String(255), nullable=False)
    file_type = db.Column(db.String(50))
    file_size = db.Column(db.BigInteger)
    storage_url = db.Column(db.Text, nullable=False)
    storage_key = db.Column(db.String(500), nullable=False)
    thumbnail_url = db.Column(db.Text)
    is_primary = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    advertisement = db.relationship('Advertisement', back_populates='advertisement_files')

    def __repr__(self):
        return f'<AdvertisementFile {self.file_name}>'
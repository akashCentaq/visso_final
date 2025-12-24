from datetime import datetime
from app.extensions import db


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(255))
    role = db.Column(db.Enum('client', 'artist', 'admin', name='user_role'), nullable=False, index=True)
    phone = db.Column(db.String(20))
    organization_id = db.Column(db.Integer, db.ForeignKey('organizations.id'), nullable=False, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)

    # Relationships
    organization = db.relationship('Organization', back_populates='users')
    client_orders = db.relationship('Order', foreign_keys='Order.client_id', back_populates='client', lazy='dynamic')
    artist_orders = db.relationship('Order', foreign_keys='Order.assigned_artist_id', back_populates='assigned_artist', lazy='dynamic')
    uploaded_files = db.relationship('OrderFile', back_populates='uploader', lazy='dynamic')
    advertisements = db.relationship('Advertisement', back_populates='artist', lazy='dynamic')
    revision_requests = db.relationship('RevisionRequest', back_populates='requester', lazy='dynamic')
    revision_files = db.relationship('RevisionFile', back_populates='uploader', lazy='dynamic')
    status_changes = db.relationship('OrderStatusHistory', back_populates='changed_by_user', lazy='dynamic')
    comments = db.relationship('Comment', back_populates='user', lazy='dynamic')
    notifications = db.relationship('Notification', back_populates='user', lazy='dynamic')
    downloads = db.relationship('Download', back_populates='user', lazy='dynamic')
    created_services = db.relationship('Service', back_populates='creator', lazy='dynamic')
    uploaded_assets = db.relationship('OrganizationAsset', back_populates='uploader', lazy='dynamic')

    def __repr__(self):
        return f'<User {self.email}>'
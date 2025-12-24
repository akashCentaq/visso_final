from datetime import datetime
from app.extensions import db


class Organization(db.Model):
    __tablename__ = "organizations"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), unique=True, nullable=False, index=True)
    description = db.Column(db.Text)
    contact_email = db.Column(db.String(255))
    contact_phone = db.Column(db.String(20))
    address = db.Column(db.Text)
    website = db.Column(db.String(255))
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    users = db.relationship('User', back_populates='organization', lazy='dynamic')
    orders = db.relationship('Order', back_populates='organization', lazy='dynamic')
    assets = db.relationship('OrganizationAsset', back_populates='organization', cascade='all, delete-orphan')

    def __repr__(self):
        return f'<Organization {self.name}>'


class OrganizationAsset(db.Model):
    __tablename__ = "organization_assets"

    id = db.Column(db.Integer, primary_key=True)
    organization_id = db.Column(db.Integer, db.ForeignKey('organizations.id'), nullable=False, index=True)
    asset_name = db.Column(db.String(255), nullable=False)
    asset_type = db.Column(db.String(50))  # e.g., 'logo', 'document', 'image', 'video', 'pdf'
    file_size = db.Column(db.BigInteger)
    storage_url = db.Column(db.Text, nullable=False)
    storage_key = db.Column(db.String(500), nullable=False)
    uploaded_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    asset_category = db.Column(
        db.Enum('branding', 'document', 'media', 'template', 'other', name='asset_category'),
        default='other',
        index=True
    )
    description = db.Column(db.Text)
    is_public = db.Column(db.Boolean, default=False)
    version = db.Column(db.Integer, default=1)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    organization = db.relationship('Organization', back_populates='assets')
    uploader = db.relationship('User', back_populates='uploaded_assets')

    def __repr__(self):
        return f'<OrganizationAsset {self.asset_name}>'
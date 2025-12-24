from datetime import datetime
from app.extensions import db


class Order(db.Model):
    __tablename__ = "orders"

    id = db.Column(db.Integer, primary_key=True)
    order_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    client_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    assigned_artist_id = db.Column(db.Integer, db.ForeignKey('users.id'), index=True)
    organization_id = db.Column(db.Integer, db.ForeignKey('organizations.id'), nullable=False, index=True)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    status = db.Column(
        db.Enum('pending', 'assigned', 'in_progress', 'revision_requested', 
                'completed', 'delivered', 'cancelled', 'review_pending' , name='order_status'),
        default='pending',
        index=True
    )
    priority = db.Column(
        db.Enum('low', 'medium', 'high', 'urgent', name='order_priority'),
        default='medium'
    )
    deadline = db.Column(db.DateTime)
    current_version = db.Column(db.Integer, default=1)
    revision_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    service_id = db.Column(db.Integer, db.ForeignKey('services.id'), index=True)


    # Relationships
    organization = db.relationship('Organization', back_populates='orders')
    client = db.relationship('User', foreign_keys=[client_id], back_populates='client_orders')
    assigned_artist = db.relationship('User', foreign_keys=[assigned_artist_id], back_populates='artist_orders')
    reference_links = db.relationship('ReferenceLink', back_populates='order', cascade='all, delete-orphan')
    order_files = db.relationship('OrderFile', back_populates='order', cascade='all, delete-orphan')
    advertisements = db.relationship('Advertisement', back_populates='order', cascade='all, delete-orphan')
    revision_requests = db.relationship('RevisionRequest', back_populates='order', cascade='all, delete-orphan')
    status_history = db.relationship('OrderStatusHistory', back_populates='order', cascade='all, delete-orphan')
    comments = db.relationship('Comment', back_populates='order', cascade='all, delete-orphan')
    notifications = db.relationship('Notification', back_populates='order', cascade='all, delete-orphan')
    downloads = db.relationship('Download', back_populates='order', cascade='all, delete-orphan')
    service = db.relationship('Service', back_populates='orders')

    def __repr__(self):
        return f'<Order {self.order_number}>'


class ReferenceLink(db.Model):
    __tablename__ = "reference_links"

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False, index=True)
    url = db.Column(db.Text, nullable=False)
    description = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    order = db.relationship('Order', back_populates='reference_links')

    def __repr__(self):
        return f'<ReferenceLink {self.id} for Order {self.order_id}>'


class OrderFile(db.Model):
    __tablename__ = "order_files"

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False, index=True)
    file_name = db.Column(db.String(255), nullable=False)
    file_type = db.Column(db.String(50))
    file_size = db.Column(db.BigInteger)
    storage_url = db.Column(db.Text, nullable=False)
    storage_key = db.Column(db.String(500), nullable=False)
    uploaded_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    file_category = db.Column(
        db.Enum('input', 'output', name='file_category'),
        default='input',
        index=True
    )
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    order = db.relationship('Order', back_populates='order_files')
    uploader = db.relationship('User', back_populates='uploaded_files')
    downloads = db.relationship('Download', back_populates='file', cascade='all, delete-orphan')

    def __repr__(self):
        return f'<OrderFile {self.file_name}>'


class OrderStatusHistory(db.Model):
    __tablename__ = "order_status_history"

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False, index=True)
    previous_status = db.Column(db.String(50))
    new_status = db.Column(db.String(50), nullable=False)
    changed_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)

    # Relationships
    order = db.relationship('Order', back_populates='status_history')
    changed_by_user = db.relationship('User', back_populates='status_changes')

    def __repr__(self):
        return f'<OrderStatusHistory {self.order_id}: {self.previous_status} -> {self.new_status}>'
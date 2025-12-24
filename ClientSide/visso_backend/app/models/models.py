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
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)

    # Relationships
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

    def __repr__(self):
        return f'<User {self.email}>'


class Order(db.Model):
    __tablename__ = "orders"

    id = db.Column(db.Integer, primary_key=True)
    order_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    client_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    assigned_artist_id = db.Column(db.Integer, db.ForeignKey('users.id'), index=True)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    status = db.Column(
        db.Enum('pending', 'assigned', 'in_progress', 'revision_requested', 
                'completed', 'delivered', 'cancelled', name='order_status'),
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

    # Relationships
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


class Comment(db.Model):
    __tablename__ = "comments"

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    comment_text = db.Column(db.Text, nullable=False)
    parent_comment_id = db.Column(db.Integer, db.ForeignKey('comments.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    order = db.relationship('Order', back_populates='comments')
    user = db.relationship('User', back_populates='comments')
    parent_comment = db.relationship('Comment', remote_side=[id], backref='replies')

    def __repr__(self):
        return f'<Comment {self.id} by User {self.user_id}>'


class Notification(db.Model):
    __tablename__ = "notifications"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'))
    notification_type = db.Column(
        db.Enum('order_created', 'order_assigned', 'order_completed', 'comment_added',
                'status_changed', 'revision_requested', 'revision_completed', name='notification_type'),
        nullable=False
    )
    title = db.Column(db.String(255), nullable=False)
    message = db.Column(db.Text)
    is_read = db.Column(db.Boolean, default=False, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)

    # Relationships
    user = db.relationship('User', back_populates='notifications')
    order = db.relationship('Order', back_populates='notifications')

    def __repr__(self):
        return f'<Notification {self.notification_type} for User {self.user_id}>'


class Download(db.Model):
    __tablename__ = "downloads"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    file_id = db.Column(db.Integer, db.ForeignKey('order_files.id'), nullable=False, index=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False, index=True)
    download_type = db.Column(
        db.Enum('order_input', 'advertisement_output', 'revision_file', name='download_type'),
        nullable=False
    )
    ip_address = db.Column(db.String(45))
    user_agent = db.Column(db.Text)
    downloaded_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)

    # Relationships
    user = db.relationship('User', back_populates='downloads')
    file = db.relationship('OrderFile', back_populates='downloads')
    order = db.relationship('Order', back_populates='downloads')

    def __repr__(self):
        return f'<Download {self.id} by User {self.user_id}>'
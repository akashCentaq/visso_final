from datetime import datetime
from app.extensions import db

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
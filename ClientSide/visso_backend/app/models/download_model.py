from datetime import datetime
from app.extensions import db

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
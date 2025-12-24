from datetime import datetime
from app.extensions import db


class Service(db.Model):
    __tablename__ = "services"

    id = db.Column(db.Integer, primary_key=True)
    service_unique_id = db.Column(db.String(50), unique=True, nullable=False, index=True)
    service_name = db.Column(db.String(255), nullable=False)
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    creator = db.relationship('User', back_populates='created_services')
    orders = db.relationship('Order', back_populates='service', lazy='dynamic')

    def __repr__(self):
        return f'<Service {self.service_unique_id}: {self.service_name}>'
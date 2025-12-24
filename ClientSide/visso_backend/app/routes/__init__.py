# Import all blueprints here
from app.routes.user_routes import user_bp
from app.routes.auth_routes import auth_bp
from app.routes.order_routes import order_bp
from app.routes.advertisement_routes import advertisement_bp
from app.routes.revision_routes import revision_bp
from app.routes.organization_routes import organization_bp
from app.routes.service_routes import service_bp
# from app.routes.comment_routes import comment_bp
# from app.routes.notification_routes import notification_bp
# from app.routes.download_routes import download_bp

# List of all blueprints with their URL prefixes
# This makes it easy to register them all in app/__init__.py
BLUEPRINTS = [
    (user_bp, '/users'),
    (auth_bp, '/auth'),
    (order_bp, '/orders'),
    (advertisement_bp, '/advertisements'),
    (revision_bp, '/revisions'),
    (organization_bp, '/organizations'),
    (service_bp, '/services'),
    # (comment_bp, '/comments'),
    # (notification_bp, '/notifications'),
    # (download_bp, '/downloads'),
]

__all__ = [
    'user_bp',
    'auth_bp',
    'order_bp',
    'advertisement_bp',
    'revision_bp',
    'organization_bp',
    'service_bp',
    # 'comment_bp',
    # 'notification_bp',
    # 'download_bp',
    # 'BLUEPRINTS',
]
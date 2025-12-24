from flask import Blueprint
from app.controllers.upload_controller import upload_bp

# Create main API blueprint
api_bp = Blueprint('api', __name__, url_prefix='/api')

def register_upload_routes(app):
    """
    Register upload routes with the Flask app
    This is separate from your existing BLUEPRINTS system
    
    Args:
        app: Flask application instance
    """
    # Register upload routes under /api prefix
    api_bp.register_blueprint(upload_bp)
    
    # Register the main API blueprint with the app
    app.register_blueprint(api_bp)
    
    print("✅ Upload routes registered:")
    print("   POST   /api/upload")
    print("   DELETE /api/delete")
    print("   GET    /api/files")
    print("   GET    /api/check/<file_name>")
    print("   GET    /api/health")


# Alternative: If you want to integrate with your existing BLUEPRINTS system
# You can export upload_bp and add it to your routes/__init__.py BLUEPRINTS list:
#
# In your app/routes/__init__.py, add:
# from app.controllers.upload_controller import upload_bp
# 
# BLUEPRINTS = [
#     # ... your existing blueprints ...
#     (upload_bp, '/api'),  # Add this line
# ]
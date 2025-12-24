from flask import Flask
from flask_cors import CORS
from config import Config
from app.extensions import db, migrate

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Enable CORS for all origins
    CORS(app, resources={r"/*": {"origins": "*"}})

    # Initialize Extensions
    db.init_app(app)
    migrate.init_app(app, db)

    # Import all models here so Flask-Migrate can detect them
    # This must be done after db.init_app() but before any migrations
    with app.app_context():
        from app import models  # This imports all models from models/__init__.py

    # Register all Blueprints (your existing routes)
    from app.routes import BLUEPRINTS
    
    for blueprint, url_prefix in BLUEPRINTS:
        app.register_blueprint(blueprint, url_prefix=url_prefix)
    
    # Register upload routes
    from app.routes.upload_routes import register_upload_routes
    register_upload_routes(app)

    return app
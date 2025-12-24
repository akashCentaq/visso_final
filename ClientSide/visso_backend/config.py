"""
Configuration file for Flask application
"""

import os
from datetime import timedelta
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get the base directory
basedir = os.path.abspath(os.path.dirname(__file__))


class Config:
    """Base configuration"""
    
    # Secret key for JWT and session management
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    
    # Database configuration
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or \
        'sqlite:///' + os.path.join(basedir, 'visso.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # JWT Configuration
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or SECRET_KEY
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=1)
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=30)
    
    # Security
    BCRYPT_LOG_ROUNDS = 12
    
    # Session
    SESSION_COOKIE_SECURE = False  # Set to True in production with HTTPS
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = 'Lax'
    
    # Flask
    JSON_SORT_KEYS = False
    
    # DigitalOcean Spaces configuration
    DO_SPACES_ENDPOINT = os.environ.get('DO_SPACES_ENDPOINT')
    DO_SPACES_REGION = os.environ.get('DO_SPACES_REGION', 'nyc3')
    DO_SPACES_KEY = os.environ.get('DO_SPACES_KEY')
    DO_SPACES_SECRET = os.environ.get('DO_SPACES_SECRET')
    DO_SPACES_NAME = os.environ.get('DO_SPACES_NAME')
    DO_SPACES_CDN_ENDPOINT = os.environ.get('DO_SPACES_CDN_ENDPOINT')
    
    # External API Key for server-to-server communication
    EXTERNAL_API_KEY = os.environ.get('EXTERNAL_API_KEY') or 'your-secure-api-key-here'
    
    # External server configuration for advertisement notifications
    EXTERNAL_SERVER_URL = os.environ.get('EXTERNAL_SERVER_URL') or 'http://192.168.18.92:8000'
    EXTERNAL_SERVER_MARK_UPLOADED_ENDPOINT = '/api/externalOrder/mark-uploaded'
    
    # File upload settings
    MAX_CONTENT_LENGTH = 1 * 1024 * 1024 * 1024  # 1GB max file size


class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True
    TESTING = False


class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    TESTING = False
    SESSION_COOKIE_SECURE = True
    
    # Override with production database
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or \
        'postgresql://user:password@localhost/visso_production'


class TestingConfig(Config):
    """Testing configuration"""
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'
    WTF_CSRF_ENABLED = False


# Configuration dictionary
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from app.services.upload_service import spaces_upload_service
import os

upload_bp = Blueprint('upload', __name__)

# Allowed file extensions
ALLOWED_EXTENSIONS = {
    'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg',  # Images
    'pdf',  # Documents
    'doc', 'docx',  # Word
    'xls', 'xlsx',  # Excel
    'ppt', 'pptx',  # PowerPoint
    'txt',  # Text
    'mp4', 'mov', 'avi', 'mkv',  # Video
    'mp3', 'wav', 'ogg',  # Audio
    'zip', 'rar', '7z'  # Archives
}


def allowed_file(filename: str) -> bool:
    """Check if file extension is allowed"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@upload_bp.route('/upload', methods=['POST'])
def upload_file():
    """
    Upload a file to DigitalOcean Spaces
    
    Expected form data:
    - file: The file to upload
    - fileName: Desired filename (with path)
    - makePublic: 'true' or 'false' (optional, defaults to true)
    - originalName: Original filename (optional, for metadata)
    
    Returns:
        JSON response with upload result
    """
    try:
        # Check if file is present
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        # Check if file was actually selected
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Validate file
        is_valid, error_message = spaces_upload_service.validate_file(
            file,
            max_size=current_app.config.get('MAX_CONTENT_LENGTH'),
            allowed_extensions=ALLOWED_EXTENSIONS
        )
        
        if not is_valid:
            return jsonify({'error': error_message}), 400
        
        # Get parameters from form data
        file_name = request.form.get('fileName', '')
        make_public = request.form.get('makePublic', 'true').lower() == 'true'
        original_name = request.form.get('originalName', file.filename)
        
        # If no filename provided, use original with secure_filename
        if not file_name:
            file_name = secure_filename(file.filename)
        
        # Prepare metadata
        metadata = {
            'original-name': original_name,
            'uploaded-at': str(os.times().elapsed),
        }
        
        # Upload file
        result = spaces_upload_service.upload_file(
            file=file,
            file_name=file_name,
            make_public=make_public,
            metadata=metadata
        )
        
        if result['success']:
            return jsonify({
                'success': True,
                'fileUrl': result['fileUrl'],
                'fileName': result['fileName'],
                'fileSize': result['fileSize'],
                'contentType': result['contentType']
            }), 200
        else:
            return jsonify({'error': result['error']}), 500
            
    except Exception as e:
        return jsonify({'error': f'Upload failed: {str(e)}'}), 500


@upload_bp.route('/delete', methods=['DELETE'])
def delete_file():
    """
    Delete a file from DigitalOcean Spaces
    
    Expected JSON body:
    - fileName: Name/path of the file to delete
    
    Returns:
        JSON response with deletion result
    """
    try:
        data = request.get_json()
        
        if not data or 'fileName' not in data:
            return jsonify({'error': 'fileName is required'}), 400
        
        file_name = data['fileName']
        
        # Delete file
        result = spaces_upload_service.delete_file(file_name)
        
        if result['success']:
            return jsonify({
                'success': True,
                'message': result['message']
            }), 200
        else:
            return jsonify({'error': result['error']}), 500
            
    except Exception as e:
        return jsonify({'error': f'Delete failed: {str(e)}'}), 500


@upload_bp.route('/files', methods=['GET'])
def list_files():
    """
    List files in DigitalOcean Spaces
    
    Query parameters:
    - prefix: Filter files by prefix (optional)
    - maxKeys: Maximum number of files to return (optional, default 1000)
    
    Returns:
        JSON response with list of files
    """
    try:
        prefix = request.args.get('prefix', '')
        max_keys = int(request.args.get('maxKeys', 1000))
        
        # List files
        result = spaces_upload_service.list_files(
            prefix=prefix,
            max_keys=max_keys
        )
        
        if result['success']:
            return jsonify({
                'success': True,
                'files': result['files'],
                'count': result['count']
            }), 200
        else:
            return jsonify({'error': result['error']}), 500
            
    except ValueError:
        return jsonify({'error': 'Invalid maxKeys parameter'}), 400
    except Exception as e:
        return jsonify({'error': f'List failed: {str(e)}'}), 500


@upload_bp.route('/check/<path:file_name>', methods=['GET'])
def check_file(file_name: str):
    """
    Check if a file exists in DigitalOcean Spaces
    
    Args:
        file_name: Name/path of the file to check
    
    Returns:
        JSON response indicating if file exists
    """
    try:
        exists = spaces_upload_service.file_exists(file_name)
        
        return jsonify({
            'exists': exists,
            'fileName': file_name
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Check failed: {str(e)}'}), 500


@upload_bp.route('/health', methods=['GET'])
def health_check():
    """
    Health check endpoint to verify upload service is configured correctly
    
    Returns:
        JSON response with service status
    """
    try:
        # Try to validate configuration
        spaces_upload_service._validate_config()
        
        return jsonify({
            'status': 'healthy',
            'service': 'upload',
            'configured': True
        }), 200
        
    except Exception as e:
        return jsonify({
            'status': 'unhealthy',
            'service': 'upload',
            'configured': False,
            'error': str(e)
        }), 500
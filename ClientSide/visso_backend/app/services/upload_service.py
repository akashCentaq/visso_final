import os
import boto3
from botocore.exceptions import ClientError, NoCredentialsError
from werkzeug.utils import secure_filename
from typing import Optional, Tuple, Dict, Any
from datetime import datetime
import unicodedata
from flask import current_app


class SpacesUploadService:
    """Service for uploading files to DigitalOcean Spaces"""

    def __init__(self):
        self.endpoint = os.getenv('DO_SPACES_ENDPOINT')
        self.region = os.getenv('DO_SPACES_REGION', 'nyc3')
        self.access_key = os.getenv('DO_SPACES_KEY')
        self.secret_key = os.getenv('DO_SPACES_SECRET')
        self.bucket_name = os.getenv('DO_SPACES_NAME')
        self.cdn_endpoint = os.getenv('DO_SPACES_CDN_ENDPOINT')
        
        self._validate_config()
        self.s3_client = self._initialize_client()

    def _validate_config(self) -> None:
        """Validate that all required configuration is present"""
        required_vars = {
            'DO_SPACES_ENDPOINT': self.endpoint,
            'DO_SPACES_KEY': self.access_key,
            'DO_SPACES_SECRET': self.secret_key,
            'DO_SPACES_NAME': self.bucket_name,
        }
        
        missing = [var for var, value in required_vars.items() if not value]
        
        if missing:
            raise ValueError(
                f"Missing required environment variables: {', '.join(missing)}"
            )

    def _initialize_client(self) -> boto3.client:
        """Initialize and return S3 client for DigitalOcean Spaces"""
        try:
            session = boto3.session.Session()
            client = session.client(
                's3',
                region_name=self.region,
                endpoint_url=self.endpoint,
                aws_access_key_id=self.access_key,
                aws_secret_access_key=self.secret_key
            )
            return client
        except Exception as e:
            raise RuntimeError(f"Failed to initialize S3 client: {str(e)}")

    def _sanitize_metadata(self, value: str) -> str:
        """Sanitize metadata value to ASCII-only characters"""
        # Normalize unicode characters and convert to ASCII
        return unicodedata.normalize('NFKD', value).encode('ascii', 'ignore').decode('ascii')

    def get_content_type(self, filename: str) -> str:
        """Get content type based on file extension"""
        extension = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
        
        mime_types = {
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'gif': 'image/gif',
            'webp': 'image/webp',
            'svg': 'image/svg+xml',
            'pdf': 'application/pdf',
            'doc': 'application/msword',
            'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'xls': 'application/vnd.ms-excel',
            'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'ppt': 'application/vnd.ms-powerpoint',
            'pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'txt': 'text/plain',
            'mp4': 'video/mp4',
            'mov': 'video/quicktime',
            'avi': 'video/x-msvideo',
            'mkv': 'video/x-matroska',
            'mp3': 'audio/mpeg',
            'wav': 'audio/wav',
            'ogg': 'audio/ogg',
            'zip': 'application/zip',
            'rar': 'application/x-rar-compressed',
            '7z': 'application/x-7z-compressed',
        }
        
        return mime_types.get(extension, 'application/octet-stream')

    def validate_file(
        self,
        file,
        max_size: Optional[int] = None,
        allowed_extensions: Optional[set] = None
    ) -> Tuple[bool, Optional[str]]:
        """
        Validate file before upload
        
        Args:
            file: File object from request
            max_size: Maximum file size in bytes (defaults to config value)
            allowed_extensions: Set of allowed file extensions
            
        Returns:
            Tuple of (is_valid, error_message)
        """
        # Get max size from config if not provided
        if max_size is None:
            max_size = current_app.config.get('MAX_CONTENT_LENGTH', 1 * 1024 * 1024 * 1024)
        
        if not file or not file.filename:
            return False, "No file provided"
        
        # Check file extension
        if '.' not in file.filename:
            return False, "File has no extension"
        
        extension = file.filename.rsplit('.', 1)[1].lower()
        
        if allowed_extensions and extension not in allowed_extensions:
            return False, f"File type .{extension} is not allowed"
        
        # Check file size by seeking to end
        file.seek(0, os.SEEK_END)
        file_size = file.tell()
        file.seek(0)  # Reset to beginning
        
        if file_size > max_size:
            max_size_mb = max_size / (1024 * 1024)
            return False, f"File size exceeds {max_size_mb:.2f}MB limit"
        
        if file_size == 0:
            return False, "File is empty"
        
        return True, None

    def upload_file(
        self,
        file,
        file_name: str,
        make_public: bool = True,
        metadata: Optional[Dict[str, str]] = None
    ) -> Dict[str, Any]:
        """
        Upload a file to DigitalOcean Spaces
        
        Args:
            file: File object from request
            file_name: Name/path for the file in the bucket
            make_public: Whether to make file publicly accessible
            metadata: Optional metadata to attach to file
            
        Returns:
            Dictionary with upload result
        """
        try:
            # Get file size
            file.seek(0, os.SEEK_END)
            file_size = file.tell()
            file.seek(0)
            
            # Prepare upload arguments
            content_type = self.get_content_type(file_name)
            
            extra_args = {
                'ContentType': content_type,
                'CacheControl': 'max-age=31536000',
            }
            
            # Set ACL if making public
            if make_public:
                extra_args['ACL'] = 'public-read'
            
            # Add metadata if provided (sanitize all values to ASCII)
            if metadata:
                sanitized_metadata = {
                    key: self._sanitize_metadata(str(value))
                    for key, value in metadata.items()
                }
                extra_args['Metadata'] = sanitized_metadata
            
            # Upload file
            self.s3_client.upload_fileobj(
                file,
                self.bucket_name,
                file_name,
                ExtraArgs=extra_args
            )
            
            # Generate file URL
            if self.cdn_endpoint:
                file_url = f"{self.cdn_endpoint}/{file_name}"
            else:
                file_url = f"{self.endpoint}/{self.bucket_name}/{file_name}"
            
            return {
                'success': True,
                'fileUrl': file_url,
                'fileName': file_name,
                'fileSize': file_size,
                'contentType': content_type
            }
            
        except NoCredentialsError:
            return {
                'success': False,
                'error': 'Invalid credentials for DigitalOcean Spaces'
            }
        except ClientError as e:
            error_code = e.response.get('Error', {}).get('Code', 'Unknown')
            return {
                'success': False,
                'error': f'Upload failed: {error_code} - {str(e)}'
            }
        except Exception as e:
            return {
                'success': False,
                'error': f'Upload failed: {str(e)}'
            }

    def delete_file(self, file_name: str) -> Dict[str, Any]:
        """
        Delete a file from DigitalOcean Spaces
        
        Args:
            file_name: Name/path of the file in the bucket
            
        Returns:
            Dictionary with deletion result
        """
        try:
            self.s3_client.delete_object(
                Bucket=self.bucket_name,
                Key=file_name
            )
            
            return {
                'success': True,
                'message': f'File {file_name} deleted successfully'
            }
            
        except ClientError as e:
            error_code = e.response.get('Error', {}).get('Code', 'Unknown')
            return {
                'success': False,
                'error': f'Delete failed: {error_code} - {str(e)}'
            }
        except Exception as e:
            return {
                'success': False,
                'error': f'Delete failed: {str(e)}'
            }

    def file_exists(self, file_name: str) -> bool:
        """
        Check if a file exists in the bucket
        
        Args:
            file_name: Name/path of the file in the bucket
            
        Returns:
            True if file exists, False otherwise
        """
        try:
            self.s3_client.head_object(
                Bucket=self.bucket_name,
                Key=file_name
            )
            return True
        except ClientError:
            return False

    def list_files(self, prefix: str = '', max_keys: int = 1000) -> Dict[str, Any]:
        """
        List files in the bucket
        
        Args:
            prefix: Prefix to filter files (like a folder path)
            max_keys: Maximum number of files to return
            
        Returns:
            Dictionary with list of files
        """
        try:
            response = self.s3_client.list_objects_v2(
                Bucket=self.bucket_name,
                Prefix=prefix,
                MaxKeys=max_keys
            )
            
            files = []
            if 'Contents' in response:
                for obj in response['Contents']:
                    if self.cdn_endpoint:
                        file_url = f"{self.cdn_endpoint}/{obj['Key']}"
                    else:
                        file_url = f"{self.endpoint}/{self.bucket_name}/{obj['Key']}"
                    
                    files.append({
                        'key': obj['Key'],
                        'url': file_url,
                        'size': obj['Size'],
                        'lastModified': obj['LastModified'].isoformat(),
                    })
            
            return {
                'success': True,
                'files': files,
                'count': len(files)
            }
            
        except ClientError as e:
            return {
                'success': False,
                'error': f'List failed: {str(e)}'
            }


# Create singleton instance
spaces_upload_service = SpacesUploadService()
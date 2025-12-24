# Implementation Summary: Organization Routes with API Key Authentication

## Overview
The organization routes have been enhanced to support external server access through API key authentication while maintaining existing JWT token authentication for user access.

## Changes Made

### 1. Enhanced Authentication Middleware (`app/middleware/auth_middleware.py`)

Added three new authentication decorators:

#### a) `@api_key_required()`
- For routes that only accept API key authentication
- Used for pure server-to-server communication
- Validates `X-API-Key` header against `EXTERNAL_API_KEY` config

#### b) `@auth_or_api_key_required(roles=None)`
- For routes that accept BOTH JWT and API key authentication
- Checks for API key first, then falls back to JWT
- Supports role-based access control for JWT users
- API key bypasses role restrictions

#### c) Security Features
- Uses `secrets.compare_digest()` for constant-time comparison
- Prevents timing attacks on API key validation
- Sets `g.is_external_api` and `g.authenticated_via` flags for tracking

### 2. Updated Organization Routes (`app/routes/organization_routes.py`)

All routes now support dual authentication:

| Endpoint | Method | Auth | Access Level |
|----------|--------|------|--------------|
| `/` | GET | JWT or API Key | Any user or external |
| `/:id` | GET | JWT or API Key | Any user or external |
| `/` | POST | JWT (admin) or API Key | Admin or external |
| `/:id` | PUT | JWT (admin) or API Key | Admin or external |
| `/:id` | DELETE | JWT (admin) or API Key | Admin or external |
| `/:id/activate` | PATCH | JWT (admin) or API Key | Admin or external |
| `/:id/deactivate` | PATCH | JWT (admin) or API Key | Admin or external |

### 3. Configuration (`config.py`)

Added API key configuration:
```python
EXTERNAL_API_KEY = os.environ.get('EXTERNAL_API_KEY') or 'your-secure-api-key-here'
```

### 4. Middleware Exports (`app/middleware/__init__.py`)

Exported new decorators:
- `api_key_required`
- `auth_or_api_key_required`

### 5. Documentation Files

Created comprehensive documentation:

- **`API_KEY_AUTHENTICATION.md`**: Complete guide with examples in cURL, Python, and Node.js
- **`ORGANIZATION_API_QUICK_REFERENCE.md`**: Quick reference for developers
- **`test_external_api.py`**: Python test script with examples

## Usage Examples

### Using API Key (External Server)

```python
import requests

headers = {
    'X-API-Key': 'your-secure-api-key',
    'Content-Type': 'application/json'
}

response = requests.get('http://localhost:5000/api/organizations/', headers=headers)
```

### Using JWT Token (User)

```python
import requests

headers = {
    'Authorization': 'Bearer your-jwt-token',
    'Content-Type': 'application/json'
}

response = requests.get('http://localhost:5000/api/organizations/', headers=headers)
```

## Security Considerations

1. **API Key Storage**: Store in environment variables, never in code
2. **Key Generation**: Use cryptographically secure random generation
3. **Constant-Time Comparison**: Prevents timing attacks
4. **HTTPS Required**: Use HTTPS in production
5. **Rate Limiting**: Consider implementing for API key requests
6. **Monitoring**: Log API key usage for security audits

## Setup Instructions

1. Generate a secure API key:
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

2. Add to `.env` file:
```bash
EXTERNAL_API_KEY=your-generated-key-here
```

3. Restart the Flask application

4. Test the API:
```bash
python test_external_api.py
```

## Authentication Flow

### With API Key:
1. Client sends request with `X-API-Key` header
2. Middleware validates key using constant-time comparison
3. Sets `g.is_external_api = True`
4. Grants access (bypasses role checks)

### With JWT Token:
1. Client sends request with `Authorization: Bearer <token>` header
2. Middleware validates token and extracts user info
3. Checks user role against required roles
4. Sets `g.current_user` with user data
5. Grants access if authorized

### Dual Authentication:
- API key is checked first
- If no API key, falls back to JWT
- API key bypasses role-based restrictions
- JWT enforces role-based access control

## Benefits

1. **Flexibility**: Support both user and server authentication
2. **Security**: Strong authentication for both methods
3. **Simplicity**: Easy integration for external services
4. **Backward Compatible**: Existing JWT auth still works
5. **Role Enforcement**: Admin operations protected for users
6. **Tracking**: Can distinguish between user and API access

## Testing

Run the test script to verify functionality:
```bash
python test_external_api.py
```

This will test:
- Valid API key authentication
- Invalid API key rejection
- All CRUD operations
- Error handling

## Next Steps

Consider implementing:
1. Multiple API keys with different permissions
2. API key expiration/rotation
3. Rate limiting per API key
4. IP whitelisting
5. Audit logging for API key usage
6. API key management endpoints

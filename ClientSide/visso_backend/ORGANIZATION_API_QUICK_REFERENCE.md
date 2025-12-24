# Organization Routes - API Key Quick Reference

## Authentication Headers

### Option 1: JWT Token (User Authentication)
```
Authorization: Bearer <jwt_token>
```
- Requires user login
- Role-based access control
- Admin role required for create/update/delete operations

### Option 2: API Key (External Server)
```
X-API-Key: <your-api-key>
```
- Server-to-server communication
- Full access to all endpoints
- No role restrictions

## Endpoints Summary

### Public Operations (Any authenticated user or API key)

**GET /api/organizations/**
- List all organizations
- Auth: JWT (any role) or API Key

**GET /api/organizations/:id**
- Get organization details
- Auth: JWT (any role) or API Key

### Admin Operations (Admin JWT or API Key)

**POST /api/organizations/**
- Create new organization
- Auth: JWT (admin role) or API Key

**PUT /api/organizations/:id**
- Update organization
- Auth: JWT (admin role) or API Key

**DELETE /api/organizations/:id**
- Delete organization
- Auth: JWT (admin role) or API Key

**PATCH /api/organizations/:id/activate**
- Activate organization
- Auth: JWT (admin role) or API Key

**PATCH /api/organizations/:id/deactivate**
- Deactivate organization
- Auth: JWT (admin role) or API Key

## Quick Test Commands

### List Organizations
```bash
# Using API Key
curl -X GET http://localhost:5000/api/organizations/ \
  -H "X-API-Key: your-api-key"

# Using JWT
curl -X GET http://localhost:5000/api/organizations/ \
  -H "Authorization: Bearer your-jwt-token"
```

### Create Organization
```bash
curl -X POST http://localhost:5000/api/organizations/ \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Organization",
    "description": "Test Description",
    "contact_email": "test@example.com"
  }'
```

### Update Organization
```bash
curl -X PUT http://localhost:5000/api/organizations/1 \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Name"}'
```

## Error Codes

- **401 Unauthorized**: Missing or invalid authentication
- **403 Forbidden**: Insufficient permissions (wrong role)
- **404 Not Found**: Organization not found
- **500 Internal Server Error**: Server error

## Setup API Key

1. Generate a secure API key:
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

2. Add to `.env` file:
```
EXTERNAL_API_KEY=your-generated-api-key-here
```

3. Restart the server

## Integration Examples

See `test_external_api.py` for complete Python examples.
See `API_KEY_AUTHENTICATION.md` for detailed documentation.

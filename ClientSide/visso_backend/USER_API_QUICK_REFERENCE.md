# User Routes - API Key Quick Reference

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

**GET /api/users/**
- List all users
- Auth: JWT (any role) or API Key

**GET /api/users/:id**
- Get user details by ID
- Auth: JWT (any role) or API Key

**GET /api/users/role/:role**
- Get users by role (client, artist, admin)
- Auth: JWT (any role) or API Key

### Admin Operations (Admin JWT or API Key)

**POST /api/users/**
- Create new user
- Auth: JWT (admin role) or API Key
- Required fields: `email`, `password`, `role`

**PUT /api/users/:id**
- Update user information
- Auth: JWT (admin role) or API Key

**DELETE /api/users/:id**
- Delete user
- Auth: JWT (admin role) or API Key

**PATCH /api/users/:id/activate**
- Activate user account
- Auth: JWT (admin role) or API Key

**PATCH /api/users/:id/deactivate**
- Deactivate user account
- Auth: JWT (admin role) or API Key

## Quick Test Commands

### List All Users
```bash
# Using API Key
curl -X GET http://localhost:5000/api/users/ \
  -H "X-API-Key: your-api-key"

# Using JWT
curl -X GET http://localhost:5000/api/users/ \
  -H "Authorization: Bearer your-jwt-token"
```

### Get User by ID
```bash
curl -X GET http://localhost:5000/api/users/1 \
  -H "X-API-Key: your-api-key"
```

### Get Users by Role
```bash
# Get all admin users
curl -X GET http://localhost:5000/api/users/role/admin \
  -H "X-API-Key: your-api-key"

# Get all artists
curl -X GET http://localhost:5000/api/users/role/artist \
  -H "X-API-Key: your-api-key"

# Get all clients
curl -X GET http://localhost:5000/api/users/role/client \
  -H "X-API-Key: your-api-key"
```

### Create User
```bash
curl -X POST http://localhost:5000/api/users/ \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "password": "SecurePassword123",
    "role": "client",
    "full_name": "John Doe",
    "phone": "+1234567890"
  }'
```

### Update User
```bash
curl -X PUT http://localhost:5000/api/users/1 \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Updated Name",
    "phone": "+9876543210"
  }'
```

### Activate User
```bash
curl -X PATCH http://localhost:5000/api/users/1/activate \
  -H "X-API-Key: your-api-key"
```

### Deactivate User
```bash
curl -X PATCH http://localhost:5000/api/users/1/deactivate \
  -H "X-API-Key: your-api-key"
```

### Delete User
```bash
curl -X DELETE http://localhost:5000/api/users/1 \
  -H "X-API-Key: your-api-key"
```

## Python Example

```python
import requests

API_KEY = "your-secure-api-key-here"
BASE_URL = "http://localhost:5000/api/users"

headers = {
    "X-API-Key": API_KEY,
    "Content-Type": "application/json"
}

# List all users
response = requests.get(f"{BASE_URL}/", headers=headers)
users = response.json()
print(users)

# Get specific user
response = requests.get(f"{BASE_URL}/1", headers=headers)
user = response.json()
print(user)

# Get users by role
response = requests.get(f"{BASE_URL}/role/artist", headers=headers)
artists = response.json()
print(artists)

# Create user
data = {
    "email": "newuser@example.com",
    "password": "SecurePassword123",
    "role": "client",
    "full_name": "Jane Smith",
    "phone": "+1234567890"
}
response = requests.post(f"{BASE_URL}/", headers=headers, json=data)
new_user = response.json()
print(new_user)

# Update user
update_data = {"full_name": "Jane Smith-Updated"}
response = requests.put(f"{BASE_URL}/1", headers=headers, json=update_data)
updated_user = response.json()
print(updated_user)

# Activate user
response = requests.patch(f"{BASE_URL}/1/activate", headers=headers)
print(response.json())

# Deactivate user
response = requests.patch(f"{BASE_URL}/1/deactivate", headers=headers)
print(response.json())
```

## Node.js Example

```javascript
const axios = require('axios');

const API_KEY = 'your-secure-api-key-here';
const BASE_URL = 'http://localhost:5000/api/users';

const headers = {
  'X-API-Key': API_KEY,
  'Content-Type': 'application/json'
};

// List all users
async function listUsers() {
  try {
    const response = await axios.get(`${BASE_URL}/`, { headers });
    console.log(response.data);
  } catch (error) {
    console.error(error.response.data);
  }
}

// Get users by role
async function getUsersByRole(role) {
  try {
    const response = await axios.get(`${BASE_URL}/role/${role}`, { headers });
    console.log(response.data);
  } catch (error) {
    console.error(error.response.data);
  }
}

// Create user
async function createUser() {
  try {
    const data = {
      email: 'newuser@example.com',
      password: 'SecurePassword123',
      role: 'artist',
      full_name: 'John Artist',
      phone: '+1234567890'
    };
    const response = await axios.post(`${BASE_URL}/`, data, { headers });
    console.log(response.data);
  } catch (error) {
    console.error(error.response.data);
  }
}

// Update user
async function updateUser(id) {
  try {
    const data = { full_name: 'Updated Name' };
    const response = await axios.put(`${BASE_URL}/${id}`, data, { headers });
    console.log(response.data);
  } catch (error) {
    console.error(error.response.data);
  }
}

// Activate user
async function activateUser(id) {
  try {
    const response = await axios.patch(`${BASE_URL}/${id}/activate`, {}, { headers });
    console.log(response.data);
  } catch (error) {
    console.error(error.response.data);
  }
}
```

## Available User Roles

- **admin**: Full system access
- **artist**: Content creator/service provider
- **client**: Service consumer

## Request/Response Examples

### Create User Request Body
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123",
  "role": "client",
  "full_name": "John Doe",
  "phone": "+1234567890",
  "address": "123 Main St",
  "profile_image": "https://example.com/image.jpg"
}
```

### Successful User Creation Response
```json
{
  "message": "User created successfully",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "client",
    "phone": "+1234567890",
    "is_active": true,
    "created_at": "2025-12-15T10:30:00Z"
  }
}
```

### Update User Request Body
```json
{
  "full_name": "Updated Name",
  "phone": "+9876543210",
  "address": "456 New Street"
}
```

## Error Responses

### Missing API Key
```json
{
  "error": "API key is missing"
}
```
Status: 401

### Invalid API Key
```json
{
  "error": "Invalid API key"
}
```
Status: 401

### Missing Required Fields
```json
{
  "error": "Missing required fields"
}
```
Status: 400

### User Not Found
```json
{
  "error": "User not found"
}
```
Status: 404

### Insufficient Permissions
```json
{
  "error": "Access denied. Required roles: admin"
}
```
Status: 403

## Security Notes

1. **Password Handling**: Passwords are automatically hashed before storage
2. **Sensitive Data**: Password hashes are never returned in API responses
3. **API Key Security**: Keep your API key secure and never commit to version control
4. **HTTPS**: Always use HTTPS in production
5. **Rate Limiting**: Consider implementing rate limiting for production

## Testing

Test the user API with the provided test script or create your own:

```bash
# Test listing users
curl -X GET http://localhost:5000/api/users/ \
  -H "X-API-Key: your-secure-api-key-here"

# Test with invalid API key (should fail)
curl -X GET http://localhost:5000/api/users/ \
  -H "X-API-Key: invalid-key"
```

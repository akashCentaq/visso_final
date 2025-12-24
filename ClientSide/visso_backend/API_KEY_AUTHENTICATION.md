# API Key Authentication for External Servers

This document describes how to access organization routes using API key authentication for server-to-server communication.

## Overview

The organization routes now support two authentication methods:
1. **JWT Token Authentication** - For authenticated users (with role-based access)
2. **API Key Authentication** - For external servers and integrations

## Configuration

### Setting Up the API Key

Add the API key to your environment variables or `.env` file:

```bash
EXTERNAL_API_KEY=your-secure-api-key-here
```

**Important:** Generate a strong, random API key for production. Example:
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

## Using API Key Authentication

### Request Header

Include the API key in the request header:

```
X-API-Key: your-secure-api-key-here
```

### Example Requests

#### 1. List All Organizations

```bash
curl -X GET http://localhost:5000/api/organizations/ \
  -H "X-API-Key: your-secure-api-key-here"
```

#### 2. Get Organization by ID

```bash
curl -X GET http://localhost:5000/api/organizations/1 \
  -H "X-API-Key: your-secure-api-key-here"
```

#### 3. Create Organization

```bash
curl -X POST http://localhost:5000/api/organizations/ \
  -H "X-API-Key: your-secure-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Organization",
    "description": "Organization description",
    "contact_email": "contact@example.com",
    "contact_phone": "+1234567890",
    "address": "123 Main St",
    "website": "https://example.com"
  }'
```

#### 4. Update Organization

```bash
curl -X PUT http://localhost:5000/api/organizations/1 \
  -H "X-API-Key: your-secure-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Name",
    "description": "Updated description"
  }'
```

#### 5. Delete Organization

```bash
curl -X DELETE http://localhost:5000/api/organizations/1 \
  -H "X-API-Key: your-secure-api-key-here"
```

#### 6. Activate Organization

```bash
curl -X PATCH http://localhost:5000/api/organizations/1/activate \
  -H "X-API-Key: your-secure-api-key-here"
```

#### 7. Deactivate Organization

```bash
curl -X PATCH http://localhost:5000/api/organizations/1/deactivate \
  -H "X-API-Key: your-secure-api-key-here"
```

## Python Example

```python
import requests

API_KEY = "your-secure-api-key-here"
BASE_URL = "http://localhost:5000/api/organizations"

headers = {
    "X-API-Key": API_KEY,
    "Content-Type": "application/json"
}

# List all organizations
response = requests.get(f"{BASE_URL}/", headers=headers)
organizations = response.json()
print(organizations)

# Get specific organization
response = requests.get(f"{BASE_URL}/1", headers=headers)
organization = response.json()
print(organization)

# Create organization
data = {
    "name": "New Organization",
    "description": "Description here",
    "contact_email": "contact@example.com"
}
response = requests.post(f"{BASE_URL}/", headers=headers, json=data)
new_org = response.json()
print(new_org)

# Update organization
update_data = {"name": "Updated Name"}
response = requests.put(f"{BASE_URL}/1", headers=headers, json=update_data)
updated_org = response.json()
print(updated_org)
```

## Node.js Example

```javascript
const axios = require('axios');

const API_KEY = 'your-secure-api-key-here';
const BASE_URL = 'http://localhost:5000/api/organizations';

const headers = {
  'X-API-Key': API_KEY,
  'Content-Type': 'application/json'
};

// List all organizations
async function listOrganizations() {
  try {
    const response = await axios.get(`${BASE_URL}/`, { headers });
    console.log(response.data);
  } catch (error) {
    console.error(error.response.data);
  }
}

// Create organization
async function createOrganization() {
  try {
    const data = {
      name: 'New Organization',
      description: 'Description here',
      contact_email: 'contact@example.com'
    };
    const response = await axios.post(`${BASE_URL}/`, data, { headers });
    console.log(response.data);
  } catch (error) {
    console.error(error.response.data);
  }
}

// Get organization by ID
async function getOrganization(id) {
  try {
    const response = await axios.get(`${BASE_URL}/${id}`, { headers });
    console.log(response.data);
  } catch (error) {
    console.error(error.response.data);
  }
}
```

## Available Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | List all organizations | JWT or API Key |
| GET | `/:id` | Get organization by ID | JWT or API Key |
| POST | `/` | Create organization | Admin JWT or API Key |
| PUT | `/:id` | Update organization | Admin JWT or API Key |
| DELETE | `/:id` | Delete organization | Admin JWT or API Key |
| PATCH | `/:id/activate` | Activate organization | Admin JWT or API Key |
| PATCH | `/:id/deactivate` | Deactivate organization | Admin JWT or API Key |

## Authentication Methods Comparison

### JWT Token Authentication
- **Use for:** User-facing applications
- **Requires:** User login and role-based permissions
- **Header:** `Authorization: Bearer <token>`
- **Advantages:** User-specific, role-based access control
- **Limitations:** Requires user authentication, token expiration

### API Key Authentication
- **Use for:** Server-to-server communication
- **Requires:** Valid API key
- **Header:** `X-API-Key: <api-key>`
- **Advantages:** No user context needed, simpler integration
- **Limitations:** No user tracking, full access permissions

## Security Best Practices

1. **Keep API Keys Secret:** Never commit API keys to version control
2. **Use Environment Variables:** Store API keys in `.env` files
3. **Rotate Keys Regularly:** Change API keys periodically
4. **Use HTTPS:** Always use HTTPS in production
5. **Monitor Usage:** Log and monitor API key usage
6. **Rate Limiting:** Consider implementing rate limiting for API key requests
7. **IP Whitelisting:** Optionally restrict API key usage to specific IP addresses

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

### Missing Authentication
```json
{
  "error": "Authentication required (JWT token or API key)"
}
```
Status: 401

## Testing

Test the API key authentication:

```bash
# Test with valid API key
curl -X GET http://localhost:5000/api/organizations/ \
  -H "X-API-Key: your-secure-api-key-here"

# Test with invalid API key (should fail)
curl -X GET http://localhost:5000/api/organizations/ \
  -H "X-API-Key: invalid-key"

# Test without API key (should fail)
curl -X GET http://localhost:5000/api/organizations/
```

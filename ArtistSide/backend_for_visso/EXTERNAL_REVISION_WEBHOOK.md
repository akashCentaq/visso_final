# External Revision Webhook Documentation

## Overview
This document describes how to send revision requests from an external server to this backend system via webhook.

## Endpoint
```
POST /api/revisions/webhook
```

## Headers
```
Content-Type: application/json
```

## Request Body Structure

The webhook expects a JSON payload with the following structure:

```json
{
  "organization": {
    "id": "org_123456",
    "name": "Example Organization",
    "contact_email": "contact@example.com",
    "contact_phone": "+1234567890",
    "address": "123 Main St, City, Country"
  },
  "requester": {
    "id": "user_789",
    "email": "client@example.com",
    "full_name": "John Doe",
    "role": "client"
  },
  "external_order_id": "order_ext_12345",
  "service": {
    "service_unique_id": "service_001",
    "service_name": "Logo Design"
  },
  "revision_notes": "Please change the color scheme to blue and adjust the font size",
  "for_version": 1,
  "next_version": 2,
  "reference_links": [
    {
      "url": "https://example.com/reference1",
      "description": "Color reference"
    },
    {
      "url": "https://example.com/reference2",
      "description": "Font reference"
    }
  ],
  "files": [
    {
      "file_name": "revised_feedback.pdf",
      "file_type": "application/pdf",
      "file_size": 1024000,
      "storage_url": "https://storage.example.com/files/revised_feedback.pdf",
      "storage_key": "files/revised_feedback.pdf",
      "description": "Detailed feedback document"
    },
    {
      "file_name": "reference_image.jpg",
      "file_type": "image/jpeg",
      "file_size": 512000,
      "storage_url": "https://storage.example.com/files/reference_image.jpg",
      "storage_key": "files/reference_image.jpg",
      "description": "Visual reference for changes"
    }
  ]
}
```

## Field Descriptions

### organization (required)
- `id` (string, required): Unique identifier for the organization
- `name` (string, required): Organization name
- `contact_email` (string, required): Organization contact email
- `contact_phone` (string, optional): Organization phone number
- `address` (string, optional): Organization address

### requester (required)
- `id` (string, required): External user ID
- `email` (string, required): User email address
- `full_name` (string, optional): User's full name
- `role` (string, required): User role - either "client" or "artist"

### external_order_id (optional)
- `external_order_id` (string, optional): The external ID of the order this revision is for
  - If provided, the system will attempt to link this revision to an existing external order
  - If not provided, the revision will be created without an external order link

### service (optional)
- `service_unique_id` (string, optional): Unique identifier for the service
- `service_name` (string, optional): Name of the service
  - If service doesn't exist, it will be created automatically with a default workflow

### Revision Details
- `revision_notes` (string, required): Detailed notes about what needs to be revised
- `for_version` (integer, optional): The version number being revised (default: 1)
- `next_version` (integer, optional): The next version number (default: for_version + 1)

### reference_links (optional)
Array of reference links for the revision:
- `url` (string, required): URL of the reference
- `description` (string, optional): Description of the reference

### files (optional)
Array of files associated with the revision:
- `file_name` (string, required): Name of the file
- `file_type` (string, optional): MIME type of the file
- `file_size` (integer, optional): File size in bytes
- `storage_url` (string, required): URL where the file is stored
- `storage_key` (string, required): Storage key/path for the file
- `description` (string, optional): Description of the file

## Response

### Success Response (201 Created)
```json
{
  "success": true,
  "msg": "External revision request received successfully",
  "data": {
    "revisionRequest": {
      "id": "clx123abc",
      "orderId": null,
      "externalOrderId": "clx456def",
      "serviceId": "clx789ghi",
      "requestedBy": "clx012jkl",
      "revisionNotes": "Please change the color scheme to blue and adjust the font size",
      "forVersion": 1,
      "nextVersion": 2,
      "status": "PENDING",
      "createdAt": "2025-12-12T10:30:00.000Z",
      "requester": {
        "id": "clx012jkl",
        "name": "John Doe",
        "email": "client@example.com",
        "role": "CLIENT"
      },
      "externalOrder": {
        "id": "clx456def",
        "title": "Logo Design Project",
        "externalOrderNumber": "ORD-2025-001",
        "organisationId": "org_123456"
      },
      "service": {
        "id": "clx789ghi",
        "serviceUniqueId": "service_001",
        "serviceName": "Logo Design"
      },
      "revisionReferenceLinks": [
        {
          "id": "clx345mno",
          "url": "https://example.com/reference1",
          "description": "Color reference",
          "createdAt": "2025-12-12T10:30:00.000Z"
        }
      ],
      "revisionFiles": [
        {
          "id": "clx678pqr",
          "fileName": "revised_feedback.pdf",
          "fileType": "application/pdf",
          "fileSize": "1024000",
          "storageUrl": "https://storage.example.com/files/revised_feedback.pdf",
          "description": "Detailed feedback document",
          "createdAt": "2025-12-12T10:30:00.000Z"
        }
      ]
    },
    "createdOrganisation": false,
    "createdRequester": true,
    "createdService": false
  }
}
```

### Error Responses

#### 400 Bad Request - Missing Organization ID
```json
{
  "success": false,
  "msg": "Organisation ID is required"
}
```

#### 500 Internal Server Error
```json
{
  "success": false,
  "msg": "Error message details"
}
```

## How It Works

1. **Organization Management**: 
   - The system checks if the organization exists by ID or email
   - If not found, creates a new organization with the provided details

2. **User Management**:
   - Checks if the requester user exists by email within the organization
   - If not found, creates a new user with role "CLIENT" or "ARTIST" based on the provided role
   - New users get a default password: "ChangeMe@123" (should be changed on first login)

3. **External Order Linking**:
   - If `external_order_id` is provided, attempts to find and link to existing external order
   - If not found, logs a warning but continues creating the revision

4. **Service Management**:
   - If service data is provided, checks if service exists by unique ID
   - If not found, creates new service with a default workflow
   - Service is linked to the revision request

5. **Revision Creation**:
   - Creates the revision request with all provided data
   - Uploads reference links and files as child records
   - Status is set to "PENDING" by default

6. **Notifications**:
   - All ADMIN users in the organization receive a notification
   - Notification type: "REVISION_REQUESTED"
   - Includes revision details and requester information

## Example cURL Request

```bash
curl -X POST https://your-backend-url/api/revisions/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "organization": {
      "id": "org_123456",
      "name": "Example Organization",
      "contact_email": "contact@example.com",
      "contact_phone": "+1234567890",
      "address": "123 Main St"
    },
    "requester": {
      "id": "user_789",
      "email": "client@example.com",
      "full_name": "John Doe",
      "role": "client"
    },
    "external_order_id": "order_ext_12345",
    "service": {
      "service_unique_id": "service_001",
      "service_name": "Logo Design"
    },
    "revision_notes": "Please change the color scheme to blue",
    "for_version": 1,
    "next_version": 2,
    "reference_links": [
      {
        "url": "https://example.com/reference1",
        "description": "Color reference"
      }
    ],
    "files": [
      {
        "file_name": "feedback.pdf",
        "file_type": "application/pdf",
        "file_size": 1024000,
        "storage_url": "https://storage.example.com/feedback.pdf",
        "storage_key": "files/feedback.pdf",
        "description": "Feedback document"
      }
    ]
  }'
```

## Comparison with External Order Webhook

Both webhooks follow a similar pattern:

- **External Order Webhook**: `/api/external-orders/webhook` - Creates new orders from external system
- **External Revision Webhook**: `/api/revisions/webhook` - Creates revision requests from external system

Both handle organization, user, and service creation/linking automatically.

## Security Notes

⚠️ **Important**: This webhook currently has no authentication. In production, you should:
1. Add API key authentication
2. Implement IP whitelisting
3. Use HTTPS only
4. Add request signing/verification
5. Implement rate limiting

## Testing

You can test the webhook locally using tools like:
- Postman
- cURL
- Insomnia
- HTTPie

Make sure your server is running and the database is properly configured.

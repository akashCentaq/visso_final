# Mark Uploaded Endpoint Documentation

## Overview
This endpoint allows external servers to mark orders as `UPLOADED` when files have been uploaded to their system. It accepts an external order ID and updates the status of all related converted orders.

## Endpoint Details

**URL:** `POST /api/external/mark-uploaded`

**Authentication:** API Key (via `x-api-key` header)

**Content-Type:** `application/json`

## Request

### Headers
```
x-api-key: your-external-api-key-for-incoming-requests
Content-Type: application/json
```

### Body
```json
{
  "externalOrderNumber": "EXT-2025-001"
}
```

### Parameters
- `externalOrderNumber` (string, required): The external order number to process

## Response

### Success Response (200 OK)
```json
{
  "success": true,
  "msg": "Orders marked as UPLOADED successfully",
  "data": {
    "externalOrderId": 123,
    "externalOrderNumber": "EXT-2025-001",
    "updatedOrdersCount": 3,
    "updatedOrders": [
      {
        "orderId": "clx1234567890",
        "title": "Main Order Title",
        "previousStatus": "COMPLETED",
        "newStatus": "UPLOADED",
        "type": "main"
      },
      {
        "orderId": "clx0987654321",
        "title": "Revision 1",
        "previousStatus": "COMPLETED",
        "newStatus": "UPLOADED",
        "type": "revision",
        "revisionId": "clxrev123456"
      },
      {
        "orderId": "clx1122334455",
        "title": "Revision 2",
        "previousStatus": "COMPLETED",
        "newStatus": "UPLOADED",
        "type": "revision",
        "revisionId": "clxrev789012"
      }
    ]
  }
}
```

### Error Responses

#### 400 Bad Request - Missing External Order Number
```json
{
  "success": false,
  "msg": "External order number is required"
}
```

#### 401 Unauthorized - Missing API Key
```json
{
  "success": false,
  "msg": "API key is required. Please provide 'x-api-key' header."
}
```

#### 401 Unauthorized - Invalid API Key
```json
{
  "success": false,
  "msg": "Invalid API key"
}
```

#### 500 Internal Server Error - External Order Not Found
```json
{
  "success": false,
  "msg": "External order not found"
}
```

## How It Works

1. **Receives External Order Number**: The endpoint accepts an external order number from the external server.

2. **Finds Related Orders**: It looks up:
   - The main converted order (if the external order was converted)
   - All revision requests that were converted to orders

3. **Updates Status**: Changes the status to `UPLOADED` for:
   - The main converted order
   - All converted revision orders linked to the external order

4. **Returns Summary**: Provides details about all updated orders including previous and new status.

## Setup

### Environment Variable
Add this to your `.env` file:
```env
EXTERNAL_API_KEY=your-secure-random-api-key-here
```

**Important:** Keep this API key secure and share it only with the external server that needs to call this endpoint.

## Example Usage

### cURL
```bash
curl -X POST http://localhost:3000/api/external/mark-uploaded \
  -H "x-api-key: your-external-api-key-for-incoming-requests" \
  -H "Content-Type: application/json" \
  -d '{"externalOrderNumber": "EXT-2025-001"}'
```

### Node.js (axios)
```javascript
const axios = require('axios');

const response = await axios.post(
  'http://localhost:3000/api/external/mark-uploaded',
  { externalOrderNumber: 'EXT-2025-001' },
  {
    headers: {
      'x-api-key': 'your-external-api-key-for-incoming-requests',
      'Content-Type': 'application/json'
    }
  }
);

console.log(response.data);
```

### Python (requests)
```python
import requests

response = requests.post(
    'http://localhost:3000/api/external/mark-uploaded',
    json={'externalOrderNumber': 'EXT-2025-001'},
    headers={
        'x-api-key': 'your-external-api-key-for-incoming-requests',
        'Content-Type': 'application/json'
    }
)

print(response.json())
```

## Testing

Use the provided test script:
```bash
node test-mark-uploaded.js
```

Make sure to update the configuration in the test file:
- `BASE_URL`: Your server URL
- `API_KEY`: Your actual API key
- `EXTERNAL_ORDER_NUMBER`: A valid external order number to test with

## Security Notes

1. **API Key**: The endpoint is protected by an API key. Store it securely in your `.env` file.
2. **HTTPS**: In production, always use HTTPS to encrypt the API key in transit.
3. **Rate Limiting**: Consider adding rate limiting for this endpoint if needed.
4. **IP Whitelisting**: Consider restricting access to specific IP addresses of the external server.

## Business Logic

- Only converted orders are updated (orders where `externalOrderId` or `revisionRequestId` is set)
- The status changes from any current status to `UPLOADED`
- Both main orders and revision orders are updated in a single transaction
- If no converted orders exist, the endpoint still returns success with 0 updated orders

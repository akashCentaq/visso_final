# External Webhooks Comparison

## Summary of Implementation

This backend now supports receiving both **External Orders** and **External Revision Requests** from external servers via webhooks.

## Endpoints

| Type | Endpoint | Purpose |
|------|----------|---------|
| External Orders | `POST /api/external-orders/webhook` | Receive new orders from external system |
| External Revisions | `POST /api/revisions/webhook` | Receive revision requests from external system |

## Key Similarities

Both webhooks:
1. ✅ Automatically create/find organizations
2. ✅ Automatically create/find users (clients/artists)
3. ✅ Automatically create/find services with workflows
4. ✅ Handle file attachments
5. ✅ Handle reference links
6. ✅ Send notifications to ADMIN users
7. ✅ Use database transactions for data integrity
8. ✅ Return comprehensive response data
9. ✅ No authentication required (should add API key in production)

## Key Differences

### External Order Webhook
- **Creates**: `ExternalOrder` records
- **User Type**: Creates CLIENT users (for client field) and references ARTIST users
- **Status**: Tracks original order status from external system
- **Purpose**: Bring complete orders into the system for processing
- **Links To**: Can be linked to a service
- **Files**: Stored as `ExternalOrderFile` with category (INPUT/REFERENCE/OUTPUT)
- **Conversion**: Can be converted to regular Order records

### External Revision Webhook
- **Creates**: `RevisionRequest` records
- **User Type**: Creates CLIENT or ARTIST users (based on requester role)
- **Status**: Always starts as PENDING
- **Purpose**: Track revision requests for existing orders
- **Links To**: 
  - Can link to existing `ExternalOrder` (if external_order_id provided)
  - Can link to existing `Order` (if orderId provided - for future use)
  - Can link to a `Service`
- **Files**: Stored as `RevisionFile` (simpler structure)
- **Conversion**: Can be converted to new Order records
- **Versioning**: Tracks version numbers (forVersion, nextVersion)

## Data Models

### ExternalOrder
```javascript
{
  externalOrderId,
  externalOrderNumber,
  title,
  description,
  originalStatus,
  priority,
  currentVersion,
  revisionCount,
  deadline,
  completedAt,
  clientExternalId,
  clientFullName,
  clientEmail,
  artistExternalId,
  artistFullName,
  artistEmail,
  organisationId,
  serviceId,
  status: "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "CONVERTED"
}
```

### RevisionRequest
```javascript
{
  id,
  orderId,              // Can link to internal Order
  externalOrderId,      // Can link to ExternalOrder
  serviceId,
  requestedBy,          // User who requested the revision
  revisionNotes,
  forVersion,           // Version being revised
  nextVersion,          // Next version number
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "REJECTED",
  converted,            // Boolean flag
  convertedOrderId      // If converted to Order
}
```

## Workflow

### External Order Flow
```
External System → Webhook → ExternalOrder Created → 
Notification Sent → Admin Reviews → Convert to Order → 
Assign to Workflow → Process
```

### External Revision Flow
```
External System → Webhook → RevisionRequest Created → 
Notification Sent → Admin Reviews → Convert to Order → 
Assign to Workflow → Process as Revision
```

## Usage Examples

### Sending an External Order
```bash
curl -X POST http://localhost:3000/api/external-orders/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "organization": {...},
    "client": {...},
    "order_id": "ext_order_123",
    "order_number": "ORD-2025-001",
    "title": "New Logo Design",
    "description": "Create a modern logo",
    "status": "pending",
    "priority": "high",
    "service": {...},
    "files": [...],
    "reference_links": [...]
  }'
```

### Sending an External Revision
```bash
curl -X POST http://localhost:3000/api/revisions/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "organization": {...},
    "requester": {...},
    "external_order_id": "order_ext_12345",
    "revision_notes": "Change color to blue",
    "for_version": 1,
    "next_version": 2,
    "service": {...},
    "files": [...],
    "reference_links": [...]
  }'
```

## Database Tables

### Created/Used by External Order Webhook
- `organisations`
- `users`
- `services`
- `workflows`
- `external_orders`
- `external_order_files`
- `external_order_reference_links`
- `external_order_comments`
- `notifications`

### Created/Used by External Revision Webhook
- `organisations`
- `users`
- `services`
- `workflows`
- `revision_requests`
- `revision_files`
- `revision_reference_links`
- `notifications`

## Notification Types

| Webhook Type | Notification Type | Priority | Sent To |
|--------------|------------------|----------|---------|
| External Order | `EXTERNAL_ORDER_RECEIVED` | Based on order priority | All ADMIN users in org |
| External Revision | `REVISION_REQUESTED` | MEDIUM | All ADMIN users in org |

## Future Enhancements

### Security (HIGH PRIORITY)
- [ ] Add API key authentication
- [ ] Implement request signature verification
- [ ] Add IP whitelisting
- [ ] Rate limiting per organization
- [ ] HTTPS enforcement

### Features
- [ ] Webhook retry mechanism
- [ ] Webhook delivery logs
- [ ] Webhook response callbacks
- [ ] Batch webhook processing
- [ ] Webhook event subscriptions

### Validation
- [ ] Schema validation for incoming data
- [ ] File size limits
- [ ] File type restrictions
- [ ] Data sanitization
- [ ] Duplicate detection

## Testing Checklist

- [ ] Test creating new organization
- [ ] Test using existing organization
- [ ] Test creating new user
- [ ] Test using existing user
- [ ] Test creating new service
- [ ] Test using existing service
- [ ] Test with files
- [ ] Test with reference links
- [ ] Test linking to external order
- [ ] Test without external order
- [ ] Test notification creation
- [ ] Test error handling
- [ ] Test with missing required fields
- [ ] Test with invalid data

## Error Handling

Both webhooks handle:
- Missing organization ID (400 error)
- Database errors (500 error)
- Transaction rollback on failure
- Detailed error logging to console
- User-friendly error messages

## Response Format

Both webhooks return consistent response format:

**Success (201)**:
```json
{
  "success": true,
  "msg": "...",
  "data": {...}
}
```

**Error (4xx/5xx)**:
```json
{
  "success": false,
  "msg": "error message"
}
```

## Integration Points

### External System → This Backend
1. External system sends webhook when order is created → `/api/external-orders/webhook`
2. External system sends webhook when revision is requested → `/api/revisions/webhook`

### This Backend → External System (Future)
1. Status update callbacks
2. Completion notifications
3. File delivery webhooks

## Documentation Files

1. `EXTERNAL_REVISION_WEBHOOK.md` - Detailed revision webhook documentation
2. `WEBHOOKS_COMPARISON.md` - This file
3. API documentation (if exists)

## Related Files

### External Order Implementation
- `controllers/externalOrderController.js`
- `services/externalOrderService.js`
- `routes/externalExternalRoutes.js`

### External Revision Implementation
- `controllers/revisionController.js` (added `receiveRevision` function)
- `services/revisionService.js` (added `receiveExternalRevision` function)
- `routes/revisionRoutes.js` (added webhook route)

---

**Implementation Date**: December 12, 2025  
**Status**: ✅ Complete and Ready for Testing

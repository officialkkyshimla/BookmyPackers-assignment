# API Documentation - Prowider Lead Distribution System

Complete API reference for all endpoints.

## Base URL
```
http://localhost:3000/api
```

## Lead Management

### 1. Create Lead
**POST** `/leads`

Creates a new lead with automatic assignment to 3 providers.

**Request Body:**
```json
{
  "name": "John Doe",
  "phone": "9876543210",
  "city": "New York",
  "service": "Service 1",
  "description": "Need service urgently"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Lead created and assigned successfully",
  "lead": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "phone": "9876543210",
    "city": "New York",
    "service": "Service 1",
    "description": "Need service urgently",
    "assignedProviders": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "providerNumber": 1,
        "name": "Provider 1",
        "monthlyQuota": 10,
        "leadsReceivedThisMonth": 5
      },
      {
        "_id": "507f1f77bcf86cd799439013",
        "providerNumber": 2,
        "name": "Provider 2",
        "monthlyQuota": 10,
        "leadsReceivedThisMonth": 6
      },
      {
        "_id": "507f1f77bcf86cd799439014",
        "providerNumber": 3,
        "name": "Provider 3",
        "monthlyQuota": 10,
        "leadsReceivedThisMonth": 4
      }
    ],
    "status": "assigned",
    "createdAt": "2024-05-23T10:30:00Z"
  }
}
```

**Error Responses:**

**400 Bad Request** - Missing fields:
```json
{
  "error": "Missing required fields"
}
```

**409 Conflict** - Duplicate lead:
```json
{
  "error": "A lead with this phone number for this service already exists"
}
```

**500 Internal Server Error**:
```json
{
  "error": "Failed to create lead"
}
```

---

### 2. Get All Leads
**GET** `/leads`

Retrieves all leads with populated provider information.

**Response (200 OK):**
```json
{
  "success": true,
  "leads": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "phone": "9876543210",
      "city": "New York",
      "service": "Service 1",
      "assignedProviders": [...],
      "status": "assigned",
      "createdAt": "2024-05-23T10:30:00Z"
    }
  ]
}
```

---

## Dashboard

### 3. Get Provider Dashboard
**GET** `/dashboard/[providerId]`

Retrieves provider's quota, stats, and assigned leads.

**Parameters:**
- `providerId` (required, path): MongoDB ID of provider

**Response (200 OK):**
```json
{
  "success": true,
  "provider": {
    "_id": "507f1f77bcf86cd799439012",
    "providerNumber": 1,
    "name": "Provider 1",
    "monthlyQuota": 10,
    "leadsReceivedThisMonth": 7,
    "remainingQuota": 3,
    "lastQuotaReset": "2024-05-01T00:00:00Z"
  },
  "leadsCount": 7,
  "leads": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "phone": "9876543210",
      "city": "New York",
      "service": "Service 1",
      "description": "Need service urgently",
      "status": "assigned",
      "createdAt": "2024-05-23T10:30:00Z"
    }
  ]
}
```

**Error Response:**

**404 Not Found**:
```json
{
  "error": "Provider not found"
}
```

---

## Webhooks

### 4. Payment Confirmation Webhook
**POST** `/webhook/payment-confirm`

Resets provider's monthly quota when payment is confirmed.

**Features:**
- Idempotent: Same `webhookId` returns cached result
- Safe for retries: No side effects from duplicate calls
- Audit logged: All webhook calls recorded

**Request Body:**
```json
{
  "webhookId": "unique-webhook-id-12345",
  "providerId": "507f1f77bcf86cd799439012"
}
```

**Response (200 OK) - First Call:**
```json
{
  "success": true,
  "message": "Provider quota reset successfully",
  "provider": {
    "_id": "507f1f77bcf86cd799439012",
    "providerNumber": 1,
    "monthlyQuota": 10,
    "leadsReceivedThisMonth": 0,
    "remainingQuota": 10
  }
}
```

**Response (200 OK) - Duplicate Call (Same webhookId):**
```json
{
  "success": true,
  "message": "Webhook already processed",
  "idempotent": true
}
```

**Error Responses:**

**400 Bad Request**:
```json
{
  "error": "Missing webhookId or providerId"
}
```

**404 Not Found**:
```json
{
  "error": "Provider not found"
}
```

---

## Test Tools

### 5. Initialize Database
**POST** `/test-tools/init`

Creates 8 providers with default quotas.

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Database initialized with seed data",
  "providers": [
    {
      "_id": "507f1f77bcf86cd799439001",
      "providerNumber": 1,
      "name": "Provider 1",
      "monthlyQuota": 10,
      "leadsReceivedThisMonth": 0
    },
    {
      "_id": "507f1f77bcf86cd799439002",
      "providerNumber": 2,
      "name": "Provider 2",
      "monthlyQuota": 10,
      "leadsReceivedThisMonth": 0
    }
    // ... 6 more providers
  ]
}
```

---

### 6. Generate Test Leads
**POST** `/test-tools/generate-leads`

Generates multiple test leads for stress testing.

**Request Body:**
```json
{
  "count": 30
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Generated 30 test leads",
  "leadsGenerated": 30,
  "leads": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Test Lead 1",
      "phone": "9000000001",
      "city": "Test City",
      "service": "Service 1",
      "assignedProviders": [...],
      "status": "assigned",
      "createdAt": "2024-05-23T10:30:00Z"
    }
    // ... 29 more leads
  ]
}
```

---

### 7. Get All Providers
**GET** `/test-tools/providers`

Lists all providers with current quota status.

**Response (200 OK):**
```json
{
  "success": true,
  "providers": [
    {
      "_id": "507f1f77bcf86cd799439001",
      "providerNumber": 1,
      "name": "Provider 1",
      "monthlyQuota": 10,
      "leadsReceivedThisMonth": 5,
      "lastQuotaReset": "2024-05-01T00:00:00Z"
    }
    // ... 7 more providers
  ]
}
```

---

### 8. Reset Data
**POST** `/test-tools/reset`

Resets either all data or just quotas.

**Query Parameters:**
- `action=reset-all` - Delete all leads, reset quotas
- `action=reset-quotas` - Reset quotas only, keep leads

**Response (200 OK):**
```json
{
  "success": true,
  "message": "All data reset successfully"
}
```

Or (if `action=reset-quotas`):
```json
{
  "success": true,
  "message": "All provider quotas reset successfully",
  "providers": [
    {
      "_id": "507f1f77bcf86cd799439001",
      "providerNumber": 1,
      "monthlyQuota": 10,
      "leadsReceivedThisMonth": 0,
      "remainingQuota": 10
    }
    // ... 7 more providers
  ]
}
```

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 400 | Bad Request - Validation error |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Duplicate lead (expected) |
| 500 | Internal Server Error - Server error |

---

## Service Allocation Rules

### Mandatory Assignments
- **Service 1** → Provider 1 (mandatory)
- **Service 2** → Provider 5 (mandatory)
- **Service 3** → Provider 1 & 4 (mandatory)

### Fair Distribution Pools
- **Service 1** → Providers 2, 3, 4 (after mandatory)
- **Service 2** → Providers 6, 7, 8 (after mandatory)
- **Service 3** → Providers 2, 3, 5, 6, 7, 8 (after mandatory)

### Assignment Logic
1. Assign all mandatory providers (if quota available)
2. Remaining slots filled using round-robin from fair pool
3. Total: Exactly 3 providers per lead
4. Respects 10 leads/month quota per provider

---

## Webhook Idempotency Guarantee

**How It Works:**
1. Client sends webhook with unique `webhookId`
2. Server checks WebhookLog collection
3. If found: Return cached response (200)
4. If not found: Process webhook, save to log, return response

**Benefits:**
- Safe to retry failed requests
- No duplicate processing
- Fast response on retries (cached)
- Full audit trail

**Example:**
```bash
# First call
curl -X POST http://localhost:3000/api/webhook/payment-confirm \
  -H "Content-Type: application/json" \
  -d '{"webhookId":"webhook-123","providerId":"507f1f77bcf86cd799439012"}'
# Response: Quota reset to 10

# Second call (same webhookId)
curl -X POST http://localhost:3000/api/webhook/payment-confirm \
  -H "Content-Type: application/json" \
  -d '{"webhookId":"webhook-123","providerId":"507f1f77bcf86cd799439012"}'
# Response: "Webhook already processed" (immediate, from cache)
```

---

## Rate Limiting

Currently no rate limiting. For production, consider:
- 100 requests/minute per IP for lead creation
- 1000 requests/minute per provider for dashboard
- Webhook endpoint: 10 requests/second

---

## Error Handling

All errors return consistent format:

```json
{
  "error": "Human-readable error message"
}
```

Specific error messages:
- Duplicate lead: 409 Conflict
- Missing fields: 400 Bad Request
- Not found: 404 Not Found
- Server error: 500 Internal Server Error

---

## Testing Webhooks

**Using cURL:**

```bash
# Test webhook with unique ID
curl -X POST http://localhost:3000/api/webhook/payment-confirm \
  -H "Content-Type: application/json" \
  -d '{
    "webhookId":"webhook-'$(date +%s)'",
    "providerId":"<PROVIDER_ID>"
  }'
```

**Using JavaScript/Fetch:**

```javascript
// Generate unique webhook ID
const webhookId = `webhook-${Date.now()}-${Math.random()}`;

// Call webhook
const response = await fetch('/api/webhook/payment-confirm', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    webhookId,
    providerId: '<PROVIDER_ID>'
  })
});

const data = await response.json();
console.log(data);
```

---

## Pagination

For large result sets, use limit and sort:

**Example:**
```
GET /api/leads?limit=50&sort=-createdAt
```

Currently implemented:
- Leads: Max 100, sorted by date descending
- Providers: No limit (8 total)

---

## Authentication

Currently no authentication. For production:
- Add JWT authentication
- Provider login
- Admin tokens
- Role-based access control

---

## CORS

Currently configured for development. For production:
- Enable CORS for specific domains
- Restrict webhook endpoints
- Add API key authentication

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2024-05-23 | Initial release |

---

**Last Updated**: May 23, 2024
**Status**: Production Ready ✓

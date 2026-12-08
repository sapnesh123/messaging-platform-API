# Messaging Platform API

A backend messaging platform built using Node.js, Express.js and MongoDB.

## Technologies
- Node.js
- Express.js
- MongoDB
- Mongoose
- Zod
- Jest
- Supertest

## Installation

```bash
npm install
```

Create a `.env` file:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/messaging_platform
MONGODB_TEST_URI=mongodb://127.0.0.1:27017/messaging_platform_test
```

## Run Project

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

Base URL:

```text
http://localhost:5000
```

## API Endpoints

### 1. Create Message

**POST** `/api/v1/messages`

Headers:
```text
Content-Type: application/json
x-tenant-id: YOUR_TENANT_ID
```

Body:
```json
{
  "tenantId": "YOUR_TENANT_ID",
  "conversationId": "conv-100",
  "to": "+919876543210",
  "text": "Your order has shipped"
}
```

Creates a new message with `QUEUED` status.

### 2. Get Conversation Messages

**GET** `/api/v1/conversations/:conversationId/messages`

Example:
```text
/api/v1/conversations/conv-100/messages?limit=20
```

Headers:
```text
x-tenant-id: YOUR_TENANT_ID
```

Query parameters:
- `limit`: Number of messages to fetch.
- `cursor`: Cursor for the next page.

### 3. Get Message Details

**GET** `/api/v1/messages/:messageId`

Example:
```text
/api/v1/messages/YOUR_MESSAGE_ID
```

Headers:
```text
x-tenant-id: YOUR_TENANT_ID
```

Returns message details, current status and timestamps.

### 4. Provider Webhook

**POST** `/api/v1/webhooks/provider`

Headers:
```text
Content-Type: application/json
```

Body:
```json
{
  "eventId": "evt-test-001",
  "messageId": "YOUR_MESSAGE_ID",
  "status": "SENT",
  "occurredAt": "2026-12-08T05:00:00.000Z"
}
```

Supported webhook events:

**SENT**
```json
{
  "eventId": "evt-test-001",
  "messageId": "YOUR_MESSAGE_ID",
  "status": "SENT",
  "occurredAt": "2026-12-08T05:00:00.000Z"
}
```

**DELIVERED**
```json
{
  "eventId": "evt-test-002",
  "messageId": "YOUR_MESSAGE_ID",
  "status": "DELIVERED",
  "occurredAt": "2026-12-08T05:10:00.000Z"
}
```

**READ**
```json
{
  "eventId": "evt-test-003",
  "messageId": "YOUR_MESSAGE_ID",
  "status": "READ",
  "occurredAt": "2026-12-08T05:15:00.000Z"
}
```

**FAILED**
```json
{
  "eventId": "evt-test-005",
  "messageId": "YOUR_MESSAGE_ID",
  "status": "FAILED",
  "occurredAt": "2026-12-08T05:20:00.000Z"
}
```

Each webhook event must have a unique `eventId`.

- Duplicate events are ignored.
- Reusing an event ID with different data returns `409 Conflict`.
- Invalid payload returns `400 Bad Request`.
- Unknown message ID returns `404 Not Found`.
- Backward status updates are not allowed.

### 5. Health Check

**GET** `/health`

Checks API and database connection status.

## Message Status Flow

```text
QUEUED → SENT → DELIVERED → READ
```

A message can also move to `FAILED` from the allowed earlier statuses.


## Testing

Run automated tests:

```bash
npm test
```

Tests use Jest and Supertest.

## Notes

- MongoDB is used for persistent storage.
- Webhook events are stored with unique event IDs.
- Webhook processing happens inside the API request.
- Event storage and message updates are separate database operations, not an atomic transaction.
- Background queue, retry mechanism and authentication can be added later.




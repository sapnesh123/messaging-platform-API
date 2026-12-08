
import request from "supertest";
import app from "../app.js";

import Tenant from "../models/Tenant.js";
import Message from "../models/Message.js";
import WebhookEvent from "../models/WebhookEvent.js";

let tenant;
let message;

beforeEach(async () => {
  tenant = await Tenant.create({
    name: "Webhook Test Tenant",
  });

  message = await Message.create({
    tenantId: tenant._id,
    conversationId: "webhook-test-conv",
    to: "+919876543210",
    text: "Webhook test message",
    status: "QUEUED",
  });
});

afterEach(async () => {
  await WebhookEvent.deleteMany({});
  await Message.deleteMany({ _id: message._id });
  await Tenant.deleteOne({ _id: tenant._id });
});

describe("Provider Webhook API", () => {
  const getPayload = (overrides = {}) => ({
    eventId: "evt-jest-001",
    messageId: message._id.toString(),
    status: "SENT",
    occurredAt: "2026-12-08T06:00:00.000Z",
    ...overrides,
  });

  test("Should update message status to SENT", async () => {
    const response = await request(app)
      .post("/api/v1/webhooks/provider")
      .send(getPayload());

    expect(response.status).toBe(200);
    expect(response.body.data.currentStatus).toBe("SENT");
    expect(response.body.data.statusUpdated).toBe(true);
  });

  test("Should ignore duplicate webhook event", async () => {
    const payload = getPayload();

    await request(app)
      .post("/api/v1/webhooks/provider")
      .send(payload);

    const response = await request(app)
      .post("/api/v1/webhooks/provider")
      .send(payload);

    expect(response.status).toBe(200);
    expect(response.body.duplicate).toBe(true);
  });

  test("Should reject same eventId with different data", async () => {
    await request(app)
      .post("/api/v1/webhooks/provider")
      .send(getPayload());

    const response = await request(app)
      .post("/api/v1/webhooks/provider")
      .send(getPayload({ status: "DELIVERED" }));

    expect(response.status).toBe(409);
  });

  test("Should prevent backward status transition", async () => {
    message.status = "READ";
    await message.save();

    const response = await request(app)
      .post("/api/v1/webhooks/provider")
      .send(getPayload());

    expect(response.status).toBe(200);
    expect(response.body.data.currentStatus).toBe("READ");
    expect(response.body.data.statusUpdated).toBe(false);
  });

  test("Should reject invalid status", async () => {
    const response = await request(app)
      .post("/api/v1/webhooks/provider")
      .send(getPayload({ status: "PENDING" }));

    expect(response.status).toBe(400);
  });

  test("Should return 404 for unknown message", async () => {
    const response = await request(app)
      .post("/api/v1/webhooks/provider")
      .send(
        getPayload({
          messageId: "000000000000000000000000",
        })
      );

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("Message not found");
  });
});

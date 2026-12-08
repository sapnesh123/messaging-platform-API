
// describe("Message API Testing", () => {
//   test("First Jest test should pass", () => {
//     expect(2 + 3).toBe(5);
//   });
// });



import request from "supertest";
import app from "../app.js";
import Tenant from "../models/Tenant.js";
import Message from "../models/Message.js";
import mongoose from "mongoose";

let tenant;

beforeAll(async () => {
  console.log("MongoDB connection state:", mongoose.connection.readyState);
  console.log("Database name:", mongoose.connection.name);

  if (mongoose.connection.readyState !== 1) {
    throw new Error("MongoDB is not connected in Jest");
  }

  tenant = await Tenant.create({
    name: "Jest Test Tenant",
  });

  console.log("Tenant created:", tenant._id);
});

describe("Create Message API", () => {

  test("Should create a message successfully", async () => {
    const payload = {
      tenantId: tenant._id.toString(),
      conversationId: "jest-conv-100",
      to: "+919876543210",
      text: "Hello from Jest testing",
    };

    const response = await request(app)
      .post("/api/v1/messages")
      .set("x-tenant-id", tenant._id.toString())
      .send(payload);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.text).toBe(payload.text);
    expect(response.body.data.status).toBe("QUEUED");

    // Verify message exists in database
    const savedMessage = await Message.findById(
      response.body.data._id
    );

    expect(savedMessage).not.toBeNull();
    expect(savedMessage.text).toBe(payload.text);
  });

  test("Should return 400 when message text is missing", async () => {
    const payload = {
      tenantId: tenant._id.toString(),
      conversationId: "jest-conv-101",
      to: "+919876543210",
    };

    const response = await request(app)
      .post("/api/v1/messages")
      .set("x-tenant-id", tenant._id.toString())
      .send(payload);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
  });

});

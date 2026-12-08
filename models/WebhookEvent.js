
import mongoose from "mongoose";

const webhookEventSchema = new mongoose.Schema(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    messageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      required: true,
    },

    status: {
      type: String,
      enum: ["SENT", "DELIVERED", "READ", "FAILED"],
      required: true,
    },

    occurredAt: {
      type: Date,
      required: true,
    },

    receivedAt: {
      type: Date,
      default: Date.now,
    },

    processedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const WebhookEvent = mongoose.model(
  "WebhookEvent",
  webhookEventSchema
);

export default WebhookEvent;
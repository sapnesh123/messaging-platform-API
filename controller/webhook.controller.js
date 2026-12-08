
import Message from "../models/Message.js";
import WebhookEvent from "../models/WebhookEvent.js";

import { providerWebhookSchema } from "../validations/webhook.validation.js";

export const handleProviderWebhook = async (req, res) => {
  try {
    // 1. Validate webhook data
    const validation = providerWebhookSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook payload",
        errors: validation.error.issues,
      });
    }

    const { eventId, messageId, status, occurredAt } = validation.data;

    // 2. Check message exists
    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    // 3. Check duplicate event
    let event = await WebhookEvent.findOne({ eventId });

    if (event) {
      // Same event ID with different data
      const isSameEvent =
        event.messageId.toString() === messageId &&
        event.status === status &&
        event.occurredAt.getTime() === new Date(occurredAt).getTime();

      if (!isSameEvent) {
        return res.status(409).json({
          success: false,
          message: "Event ID already exists with different data",
        });
      }

      // Already processed
      if (event.processedAt) {
        return res.status(200).json({
          success: true,
          message: "Duplicate event ignored",
          duplicate: true,
        });
      }
    } else {
      // 4. Save event before processing
      try {
        event = await WebhookEvent.create({
          eventId,
          messageId,
          status,
          occurredAt: new Date(occurredAt),
          receivedAt: new Date(),
          processedAt: null,
        });
      } catch (error) {
        if (error.code === 11000) {
          return res.status(200).json({
            success: true,
            message: "Duplicate event ignored",
            duplicate: true,
          });
        }
        throw error;
      }
    }

    // 5. Define allowed status transitions
    const allowedStatuses = {
      SENT: ["QUEUED"],
      DELIVERED: ["QUEUED", "SENT"],
      READ: ["QUEUED", "SENT", "DELIVERED"],
      FAILED: ["QUEUED", "SENT"],
    };

    // 6. Update message only if transition is allowed
    const timestampField = `${status.toLowerCase()}At`;

    const updateResult = await Message.updateOne(
      {
        _id: messageId,
        status: { $in: allowedStatuses[status] },
      },
      {
        $set: {
          status,
          [timestampField]: new Date(occurredAt),
        },
      }
    );

    // 7. Mark event as processed
    event.processedAt = new Date();
    await event.save();

    // 8. Get latest message
    const updatedMessage = await Message.findById(messageId);

    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
      data: {
        eventId,
        receivedStatus: status,
        currentStatus: updatedMessage.status,
        statusUpdated: updateResult.modifiedCount > 0,
      },
    });

  } catch (error) {
    console.error("Webhook error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Webhook processing failed",
    });
  }
};


import { createMessageSchema } from "../validations/message.validation.js";
import Message from "../models/Message.js";
import Tenant from "../models/Tenant.js";
import mongoose from "mongoose";

export const createMessage = async (req, res) => {
  try {
    // 1. Validate request body
    const validation = createMessageSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    // 2. Get tenant ID from header
    const tenantId = req.headers["x-tenant-id"];

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: "x-tenant-id header is required",
      });
    }

    // 3. Check tenant ID matches body
    if (validation.data.tenantId !== tenantId) {
      return res.status(403).json({
        success: false,
        message: "Tenant ID mismatch",
      });
    }

    // 4. Check tenant exists
    const tenant = await Tenant.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    // 5. Create message
    const message = await Message.create({
      tenantId,
      conversationId: validation.data.conversationId,
      to: validation.data.to,
      text: validation.data.text,
      status: "QUEUED",
    });

    // 6. Success response
    return res.status(201).json({
      success: true,
      message: "Message created successfully",
      data: message,
    });

  } catch (error) {
    console.error("Create message error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const getMessageById = async (req, res) => {
  try {
    const { messageId } = req.params;
    const tenantId = req.headers["x-tenant-id"];

    // Check tenant header
    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: "x-tenant-id header is required",
      });
    }

    // Validate IDs
    if (!mongoose.isObjectIdOrHexString(tenantId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant ID",
      });
    }

    if (!mongoose.isObjectIdOrHexString(messageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID",
      });
    }

    // Find message with tenant isolation
    const message = await Message.findOne({
      _id: messageId,
      tenantId,
    }).lean();

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Message details fetched successfully",
      data: message,
    });

  } catch (error) {
    console.error("Get message error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

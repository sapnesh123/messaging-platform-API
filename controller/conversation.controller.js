
import mongoose from "mongoose";

import Message from "../models/Message.js";
import Tenant from "../models/Tenant.js";

import {
  getConversationMessagesSchema,
} from "../validations/conversation.validation.js";

export const getConversationMessages = async (req, res) => {
  try {
    // Validate query parameters
    const validation = getConversationMessagesSchema.safeParse(
      req.query
    );

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues,
      });
    }

    const { limit, cursor } = validation.data;

    // Get tenant ID
    const tenantId = req.headers["x-tenant-id"];

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: "x-tenant-id header is required",
      });
    }

    if (!mongoose.isObjectIdOrHexString(tenantId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant ID",
      });
    }

    // Check tenant
    const tenant = await Tenant.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    // Base filter
    const filter = {
      tenantId,
      conversationId: req.params.conversationId,
    };

    // Cursor validation
    if (cursor) {
      if (!mongoose.isObjectIdOrHexString(cursor)) {
        return res.status(400).json({
          success: false,
          message: "Invalid cursor",
        });
      }

      const lastMessage = await Message.findOne({
        _id: cursor,
        tenantId,
        conversationId: req.params.conversationId,
      }).select("_id createdAt");

      if (!lastMessage) {
        return res.status(400).json({
          success: false,
          message: "Invalid cursor",
        });
      }

      filter.$or = [
        {
          createdAt: { $gt: lastMessage.createdAt },
        },
        {
          createdAt: lastMessage.createdAt,
          _id: { $gt: lastMessage._id },
        },
      ];
    }

    // Fetch messages
    const messages = await Message.find(filter)
      .sort({ createdAt: 1, _id: 1 })
      .limit(limit + 1)
      .lean();

    const hasMore = messages.length > limit;

    const results = messages.slice(0, limit);

    const nextCursor = hasMore
      ? results[results.length - 1]._id.toString()
      : null;

    return res.status(200).json({
      success: true,
      count: results.length,
      pagination: {
        limit,
        hasMore,
        nextCursor,
      },
      data: results,
    });

  } catch (error) {
    console.error("Conversation messages error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

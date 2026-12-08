
import express from "express";

import {
  getConversationMessages,
} from "../controller/conversation.controller.js";

const router = express.Router();

// Get conversation messages
router.get(
  "/:conversationId/messages",
  getConversationMessages
);

export default router;

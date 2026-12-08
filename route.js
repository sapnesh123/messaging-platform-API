
import express from "express";

import messageRoutes from "./route/message.routes.js";
import conversationRoutes from "./route/conversation.routes.js";
import webhookRoutes from "./route/webhook.routes.js";

const router = express.Router();

// Message Routes
router.use("/messages", messageRoutes);

// Conversation Routes
router.use("/conversations", conversationRoutes);

// Webhook Routes
router.use("/webhooks", webhookRoutes);

export default router;


import express from "express";

import {
  handleProviderWebhook,
} from "../controller/webhook.controller.js";

const router = express.Router();

// Provider Webhook
router.post("/provider", handleProviderWebhook);

export default router;

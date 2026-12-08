
import express from "express";
import { createMessage, getMessageById } from "../controller/message.controller.js";

const router = express.Router();

// Create Message
router.post("/", createMessage);

router.get("/:messageId", getMessageById);

export default router;

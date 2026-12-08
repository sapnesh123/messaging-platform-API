import { z } from "zod";
export const createMessageSchema = z.object({
  tenantId: z
    .string()
    .min(1, "Tenant ID is required"),

  conversationId: z
    .string()
    .min(1, "Conversation ID is required")
    .max(100, "Conversation ID is too long"),

  to: z
    .string()
    .min(1, "Receiver number is required")
    .max(20, "Receiver number is too long"),

  text: z
    .string()
    .trim()
    .min(1, "Message text is required")
    .max(5000, "Message text cannot exceed 5000 characters"),
});



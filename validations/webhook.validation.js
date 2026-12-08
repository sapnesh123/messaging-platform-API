
import { z } from "zod";

export const providerWebhookSchema = z.object({
  eventId: z
    .string()
    .min(1, "Event ID is required")
    .max(200, "Event ID cannot exceed 200 characters"),

  messageId: z
    .string()
    .regex(
      /^[0-9a-fA-F]{24}$/,
      "Invalid MongoDB message ID"
    ),

  status: z.enum(
    ["SENT", "DELIVERED", "READ", "FAILED"],
    {
      error: "Invalid message status",
    }
  ),

  occurredAt: z
    .string()
    .datetime({
      offset: true,
      message: "Invalid occurredAt date format",
    }),
});

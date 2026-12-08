
import { z } from "zod";

export const getConversationMessagesSchema = z.object({
  limit: z
    .coerce
    .number()
    .int("Limit must be an integer")
    .min(1, "Minimum limit is 1")
    .max(100, "Maximum limit is 100")
    .default(20),

  cursor: z
    .string()
    .regex(
      /^[0-9a-fA-F]{24}$/,
      "Invalid cursor ID"
    )
    .optional(),
});

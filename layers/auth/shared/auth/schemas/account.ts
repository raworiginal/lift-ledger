import { z } from "zod";

export const unlinkAccountRequestSchema = z.object({
  accountId: z.string().trim().min(1, "A linked account is required."),
});

export const revokeSessionRequestSchema = z.object({
  sessionId: z.string().trim().min(1, "A session is required."),
});

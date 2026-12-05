import { z } from "zod";

export const revealRecipientSchema = z.object({
  name: z.string().min(1),
  avatar: z.string().min(1),
  categories: z.array(z.string()),
  chocolateTypes: z.array(z.string()).default([]),
  likes: z.string(),
  dislikes: z.string().nullable(),
}).strict();

export const revealResponseSchema = z.object({
  revealed: z.literal(true),
  recipient: revealRecipientSchema,
  minGiftValue: z.number().finite().nonnegative(),
}).strict();

export type RevealResponse = z.infer<typeof revealResponseSchema>;
export type RevealRecipient = RevealResponse["recipient"];

export function makeRevealResponse(recipient: z.input<typeof revealRecipientSchema>, minGiftValue: number): RevealResponse {
  return revealResponseSchema.parse({ revealed: true, recipient, minGiftValue });
}

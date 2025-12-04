import { z } from "zod";

// Waitlist signup schema for form validation
export const waitlistSignupSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export type WaitlistSignup = z.infer<typeof waitlistSignupSchema>;

// Response type for waitlist signup
export interface WaitlistResponse {
  success: boolean;
  message: string;
}

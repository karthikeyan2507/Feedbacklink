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

// Analytics event schema
export const analyticsEventSchema = z.object({
  event: z.enum(["page_view", "form_focus", "form_submit", "form_success", "share_click"]),
  variant: z.string().optional(),
  metadata: z.record(z.string()).optional(),
});

export type AnalyticsEvent = z.infer<typeof analyticsEventSchema>;

// Analytics stats type
export interface AnalyticsStats {
  pageViews: number;
  formFocus: number;
  formSubmit: number;
  formSuccess: number;
  shareClicks: number;
  conversionRate: number;
  variantStats: Record<string, { views: number; conversions: number }>;
}

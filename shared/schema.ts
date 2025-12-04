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

// A/B Testing variations
export interface ABVariation {
  id: string;
  headline: string;
  subheadline: string;
  ctaText: string;
}

export const abVariations: ABVariation[] = [
  {
    id: "control",
    headline: "Centralize all your creative feedback in one simple link",
    subheadline: "Stop chasing feedback across emails, chat, and calls. FeedbackLink gives your team and clients one easy place to share thoughts on any creative project.",
    ctaText: "Join the waitlist",
  },
  {
    id: "variant-a",
    headline: "One link for all your creative feedback",
    subheadline: "No more scattered feedback. Give your clients and team a single, simple destination to review and comment on your work.",
    ctaText: "Get early access",
  },
  {
    id: "variant-b",
    headline: "The simplest way to collect creative feedback",
    subheadline: "Create a feedback link in seconds. Share it with anyone. Watch the organized feedback roll in.",
    ctaText: "Join for free",
  },
];

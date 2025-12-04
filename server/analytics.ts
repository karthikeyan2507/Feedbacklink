import type { AnalyticsEvent, AnalyticsStats } from "@shared/schema";

interface EventStore {
  pageViews: number;
  formFocus: number;
  formSubmit: number;
  formSuccess: number;
  shareClicks: number;
  variantStats: Record<string, { views: number; conversions: number }>;
}

const analytics: EventStore = {
  pageViews: 0,
  formFocus: 0,
  formSubmit: 0,
  formSuccess: 0,
  shareClicks: 0,
  variantStats: {},
};

export function trackEvent(event: AnalyticsEvent): void {
  const variant = event.variant || "default";

  switch (event.event) {
    case "page_view":
      analytics.pageViews++;
      if (!analytics.variantStats[variant]) {
        analytics.variantStats[variant] = { views: 0, conversions: 0 };
      }
      analytics.variantStats[variant].views++;
      break;
    case "form_focus":
      analytics.formFocus++;
      break;
    case "form_submit":
      analytics.formSubmit++;
      break;
    case "form_success":
      analytics.formSuccess++;
      if (!analytics.variantStats[variant]) {
        analytics.variantStats[variant] = { views: 0, conversions: 0 };
      }
      analytics.variantStats[variant].conversions++;
      break;
    case "share_click":
      analytics.shareClicks++;
      break;
  }
}

export function getAnalyticsStats(): AnalyticsStats {
  const conversionRate = analytics.pageViews > 0 
    ? (analytics.formSuccess / analytics.pageViews) * 100 
    : 0;

  return {
    pageViews: analytics.pageViews,
    formFocus: analytics.formFocus,
    formSubmit: analytics.formSubmit,
    formSuccess: analytics.formSuccess,
    shareClicks: analytics.shareClicks,
    conversionRate: Math.round(conversionRate * 100) / 100,
    variantStats: analytics.variantStats,
  };
}

export function resetAnalytics(): void {
  analytics.pageViews = 0;
  analytics.formFocus = 0;
  analytics.formSubmit = 0;
  analytics.formSuccess = 0;
  analytics.shareClicks = 0;
  analytics.variantStats = {};
}

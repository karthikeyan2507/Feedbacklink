import { useCallback, useEffect, useRef } from "react";
import type { AnalyticsEvent } from "@shared/schema";

const trackEndpoint = "/api/analytics";

export function useAnalytics(variant?: string) {
  const hasTrackedPageView = useRef(false);
  const currentVariant = useRef(variant);
  
  useEffect(() => {
    currentVariant.current = variant;
  }, [variant]);

  const track = useCallback(
    async (event: AnalyticsEvent["event"], metadata?: Record<string, string>) => {
      try {
        await fetch(trackEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event,
            variant: currentVariant.current,
            metadata,
          }),
        });
      } catch (error) {
        console.error("Failed to track event:", error);
      }
    },
    []
  );

  useEffect(() => {
    if (!hasTrackedPageView.current && variant) {
      track("page_view");
      hasTrackedPageView.current = true;
    }
  }, [track, variant]);

  const trackFormFocus = useCallback(() => {
    track("form_focus");
  }, [track]);

  const trackFormSubmit = useCallback(() => {
    track("form_submit");
  }, [track]);

  const trackFormSuccess = useCallback(() => {
    track("form_success");
  }, [track]);

  const trackShareClick = useCallback(
    (platform: string) => {
      track("share_click", { platform });
    },
    [track]
  );

  return {
    track,
    trackFormFocus,
    trackFormSubmit,
    trackFormSuccess,
    trackShareClick,
  };
}

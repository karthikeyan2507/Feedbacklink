import { createContext, useContext, useCallback, useEffect, useRef } from "react";
import type { AnalyticsEvent } from "@shared/schema";

const trackEndpoint = "/api/analytics";

interface AnalyticsContextValue {
  trackFormFocus: () => void;
  trackFormSubmit: () => void;
  trackFormSuccess: () => void;
  trackShareClick: (platform: string) => void;
}

const AnalyticsContext = createContext<AnalyticsContextValue | null>(null);

export function AnalyticsProvider({ 
  variant, 
  children 
}: { 
  variant: string; 
  children: React.ReactNode;
}) {
  const hasTrackedPageView = useRef(false);

  const track = useCallback(
    async (event: AnalyticsEvent["event"], metadata?: Record<string, string>) => {
      try {
        await fetch(trackEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event,
            variant,
            metadata,
          }),
        });
      } catch (error) {
        console.error("Failed to track event:", error);
      }
    },
    [variant]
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

  return (
    <AnalyticsContext.Provider value={{ trackFormFocus, trackFormSubmit, trackFormSuccess, trackShareClick }}>
      {children}
    </AnalyticsContext.Provider>
  );
}

export function useAnalyticsContext() {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error("useAnalyticsContext must be used within AnalyticsProvider");
  }
  return context;
}

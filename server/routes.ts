import type { Express } from "express";
import { createServer, type Server } from "http";
import { waitlistSignupSchema, analyticsEventSchema } from "@shared/schema";
import { addToWaitlist, getWaitlistEntries, getWaitlistCount } from "./googlesheets";
import { trackEvent, getAnalyticsStats } from "./analytics";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Waitlist signup endpoint - saves email to Google Sheets
  app.post("/api/waitlist", async (req, res) => {
    try {
      // Validate the request body
      const result = waitlistSignupSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.error.errors[0]?.message || "Invalid email address",
        });
      }

      const { email } = result.data;

      // Add to Google Sheets (with duplicate check)
      const addResult = await addToWaitlist(email);

      if (addResult.duplicate) {
        return res.json({
          success: true,
          message: "You're already on the list! We'll email you before launch.",
          duplicate: true,
        });
      }

      return res.json({
        success: true,
        message: "You're on the list! We'll email you before launch.",
      });
    } catch (error) {
      console.error("Waitlist signup error:", error);
      return res.status(500).json({
        success: false,
        message: "Something went wrong. Please try again.",
      });
    }
  });

  // Get waitlist stats (for admin dashboard)
  app.get("/api/admin/waitlist", async (req, res) => {
    try {
      const entries = await getWaitlistEntries();
      const count = entries.length;

      return res.json({
        success: true,
        count,
        entries,
      });
    } catch (error) {
      console.error("Error fetching waitlist:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch waitlist data.",
      });
    }
  });

  // Get waitlist count only (lightweight endpoint)
  app.get("/api/admin/waitlist/count", async (req, res) => {
    try {
      const count = await getWaitlistCount();

      return res.json({
        success: true,
        count,
      });
    } catch (error) {
      console.error("Error fetching waitlist count:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch waitlist count.",
      });
    }
  });

  // Track analytics event
  app.post("/api/analytics", async (req, res) => {
    try {
      const result = analyticsEventSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid event data",
        });
      }

      trackEvent(result.data);

      return res.json({ success: true });
    } catch (error) {
      console.error("Analytics tracking error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to track event.",
      });
    }
  });

  // Get analytics stats (for admin dashboard)
  app.get("/api/admin/analytics", async (req, res) => {
    try {
      const stats = getAnalyticsStats();

      return res.json({
        success: true,
        stats,
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch analytics data.",
      });
    }
  });

  return httpServer;
}

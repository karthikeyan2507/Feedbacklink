import type { Express } from "express";
import { createServer, type Server } from "http";
import { waitlistSignupSchema } from "@shared/schema";
import { addToWaitlist } from "./googlesheets";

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

      // Add to Google Sheets
      await addToWaitlist(email);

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

  return httpServer;
}

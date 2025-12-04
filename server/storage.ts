// Storage interface for the waitlist landing page
// Email signups are stored directly in Google Sheets via the googlesheets.ts module

export interface IStorage {
  // Storage operations can be added here if needed
}

export class MemStorage implements IStorage {
  // In-memory storage for any future needs
}

export const storage = new MemStorage();

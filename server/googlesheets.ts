// Google Sheets integration using Replit connector
// Reference: google-sheet blueprint

import { google } from 'googleapis';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=google-sheet',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('Google Sheet not connected');
  }
  return accessToken;
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
// Always call this function again to get a fresh client.
export async function getUncachableGoogleSheetClient() {
  const accessToken = await getAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return google.sheets({ version: 'v4', auth: oauth2Client });
}

// Get Google Drive client for creating new spreadsheets
export async function getGoogleDriveClient() {
  const accessToken = await getAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return google.drive({ version: 'v3', auth: oauth2Client });
}

// Store the spreadsheet ID after creation
let spreadsheetId: string | null = null;
const SPREADSHEET_NAME = 'FeedbackLink Waitlist';

// Initialize or get the waitlist spreadsheet
export async function getOrCreateWaitlistSpreadsheet(): Promise<string> {
  if (spreadsheetId) {
    return spreadsheetId;
  }

  const sheets = await getUncachableGoogleSheetClient();
  const drive = await getGoogleDriveClient();

  // Search for existing spreadsheet
  try {
    const searchResult = await drive.files.list({
      q: `name='${SPREADSHEET_NAME}' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false`,
      fields: 'files(id, name)',
      spaces: 'drive',
    });

    if (searchResult.data.files && searchResult.data.files.length > 0) {
      spreadsheetId = searchResult.data.files[0].id!;
      return spreadsheetId;
    }
  } catch (error) {
    console.log('Could not search for existing spreadsheet, will create new one');
  }

  // Create new spreadsheet
  const createResult = await sheets.spreadsheets.create({
    requestBody: {
      properties: {
        title: SPREADSHEET_NAME,
      },
      sheets: [
        {
          properties: {
            title: 'Waitlist',
          },
        },
      ],
    },
  });

  spreadsheetId = createResult.data.spreadsheetId!;

  // Add headers
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Waitlist!A1:B1',
    valueInputOption: 'RAW',
    requestBody: {
      values: [['Email', 'Timestamp']],
    },
  });

  return spreadsheetId;
}

// Check if email already exists in waitlist
export async function isEmailInWaitlist(email: string): Promise<boolean> {
  const sheets = await getUncachableGoogleSheetClient();
  const sheetId = await getOrCreateWaitlistSpreadsheet();

  try {
    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: 'Waitlist!A:A',
    });

    const values = result.data.values || [];
    const normalizedEmail = email.toLowerCase().trim();
    
    return values.some((row) => 
      row[0] && row[0].toString().toLowerCase().trim() === normalizedEmail
    );
  } catch (error) {
    console.error('Error checking for duplicate email:', error);
    return false;
  }
}

// Get all waitlist entries
export async function getWaitlistEntries(): Promise<{ email: string; timestamp: string }[]> {
  const sheets = await getUncachableGoogleSheetClient();
  const sheetId = await getOrCreateWaitlistSpreadsheet();

  try {
    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: 'Waitlist!A:B',
    });

    const values = result.data.values || [];
    
    // Skip header row
    return values.slice(1).map((row) => ({
      email: row[0] || '',
      timestamp: row[1] || '',
    }));
  } catch (error) {
    console.error('Error getting waitlist entries:', error);
    return [];
  }
}

// Get waitlist count
export async function getWaitlistCount(): Promise<number> {
  const entries = await getWaitlistEntries();
  return entries.length;
}

// Add email to waitlist spreadsheet (with duplicate check)
export async function addToWaitlist(email: string): Promise<{ success: boolean; duplicate: boolean }> {
  const sheets = await getUncachableGoogleSheetClient();
  const sheetId = await getOrCreateWaitlistSpreadsheet();

  // Check for duplicate
  const isDuplicate = await isEmailInWaitlist(email);
  if (isDuplicate) {
    return { success: false, duplicate: true };
  }

  const timestamp = new Date().toISOString();

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: 'Waitlist!A:B',
    valueInputOption: 'RAW',
    requestBody: {
      values: [[email, timestamp]],
    },
  });

  return { success: true, duplicate: false };
}

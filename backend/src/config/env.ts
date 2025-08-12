import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  slack: {
    clientId: process.env.SLACK_CLIENT_ID,
    clientSecret: process.env.SLACK_CLIENT_SECRET,
    redirectUri: process.env.SLACK_REDIRECT_URI || 'https://localhost:5000/auth/slack/callback',
  },
  database: {
    url: process.env.DATABASE_URL || './database/tokens.db',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  }
};

// Validate required environment variables
if (!config.slack.clientId || !config.slack.clientSecret) {
  throw new Error('SLACK_CLIENT_ID and SLACK_CLIENT_SECRET are required environment variables');
} 
import app from './app';
import { config } from './config/env';
import https from 'https';
import fs from 'fs';
import path from 'path';

const PORT = config.port;

// Check if we're in development mode and need HTTPS
const isDevelopment = process.env.NODE_ENV !== 'production';
const useHttps = isDevelopment && process.env.SLACK_REDIRECT_URI?.includes('https://');

if (useHttps) {
  try {
    // For development, create a self-signed certificate
    const sslDir = path.join(__dirname, '../ssl');
    const keyPath = path.join(sslDir, 'key.pem');
    const certPath = path.join(sslDir, 'cert.pem');

    console.log('🔐 SSL Directory:', sslDir);
    console.log('🔑 Key Path:', keyPath);
    console.log('📜 Cert Path:', certPath);

    if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
      throw new Error('SSL certificates not found');
    }

    const httpsOptions = {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath)
    };

    https.createServer(httpsOptions, app).listen(PORT, () => {
      console.log(`🚀 HTTPS Server running on port ${PORT}`);
      console.log(`📱 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
      console.log(`🔗 Slack OAuth URL: https://localhost:${PORT}/auth/slack`);
      console.log(`⚠️  Note: Using self-signed certificate for HTTPS`);
    });
  } catch (error) {
    console.error('❌ Failed to start HTTPS server:', error instanceof Error ? error.message : String(error));
    console.error('💡 To use HTTPS, create SSL certificates or update SLACK_REDIRECT_URI to use HTTP');
    console.error('💡 Falling back to HTTP server...');

    // Fallback to HTTP
    app.listen(PORT, () => {
      console.log(`🚀 HTTP Server running on port ${PORT}`);
      console.log(`📱 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
      console.log(`🔗 Slack OAuth URL: http://localhost:${PORT}/auth/slack`);
    });
  }
} else {
  // Standard HTTP server
  app.listen(PORT, () => {
    console.log(`🚀 HTTP Server running on port ${PORT}`);
    console.log(`📱 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
    console.log(`🔗 Slack OAuth URL: http://localhost:${PORT}/auth/slack`);
  });
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
}); 
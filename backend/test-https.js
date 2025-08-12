const https = require('https');
const fs = require('fs');
const path = require('path');

// Test HTTPS connection to localhost:5000
const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/auth/slack',
  method: 'GET',
  rejectUnauthorized: false // Allow self-signed certificates
};

console.log('🔍 Testing HTTPS connection to localhost:5000...');

const req = https.request(options, (res) => {
  console.log(`✅ HTTPS Response Status: ${res.statusCode}`);
  console.log(`✅ HTTPS Response Headers:`, res.headers);

  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('✅ HTTPS connection successful!');
    console.log('🔗 Your Slack OAuth should now work with: https://localhost:5000/auth/slack/callback');
  });
});

req.on('error', (error) => {
  console.error('❌ HTTPS connection failed:', error.message);
  console.log('💡 Make sure the backend server is running with HTTPS');
});

req.end();

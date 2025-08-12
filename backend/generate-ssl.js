const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const sslDir = path.join(__dirname, 'ssl');

// Create ssl directory if it doesn't exist
if (!fs.existsSync(sslDir)) {
  fs.mkdirSync(sslDir);
}

console.log('🔐 Generating self-signed SSL certificates for development...');

try {
  // Generate private key
  execSync(`openssl genrsa -out "${path.join(sslDir, 'key.pem')}" 2048`, { stdio: 'inherit' });

  // Generate certificate
  execSync(`openssl req -new -x509 -key "${path.join(sslDir, 'key.pem')}" -out "${path.join(sslDir, 'cert.pem')}" -days 365 -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"`, { stdio: 'inherit' });

  console.log('✅ SSL certificates generated successfully!');
  console.log(`📁 Certificates saved in: ${sslDir}`);
  console.log('⚠️  Note: These are self-signed certificates for development only');
  console.log('🔗 Your backend can now run with HTTPS');

} catch (error) {
  console.error('❌ Failed to generate SSL certificates:', error.message);
  console.log('💡 Make sure OpenSSL is installed on your system');
  console.log('💡 Alternative: Update SLACK_REDIRECT_URI to use HTTP instead');
}

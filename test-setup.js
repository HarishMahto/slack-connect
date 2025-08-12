#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔍 Testing Slack Connect App Setup...\n');

// Check project structure
const requiredFiles = [
  'package.json',
  'README.md',
  'backend/package.json',
  'backend/tsconfig.json',
  'backend/src/app.ts',
  'backend/src/server.ts',
  'frontend/package.json',
  'frontend/tsconfig.json',
  'frontend/src/App.tsx',
  'frontend/src/main.tsx'
];

const requiredDirs = [
  'backend/src/config',
  'backend/src/controllers',
  'backend/src/models',
  'backend/src/routes',
  'backend/src/services',
  'frontend/src/components',
  'frontend/src/pages',
  'frontend/src/services'
];

console.log('📁 Checking project structure...');
let structureOk = true;

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    structureOk = false;
  }
});

requiredDirs.forEach(dir => {
  if (fs.existsSync(dir)) {
    console.log(`✅ ${dir}/`);
  } else {
    console.log(`❌ ${dir}/ - MISSING`);
    structureOk = false;
  }
});

console.log('\n📦 Checking package.json files...');

try {
  const rootPkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const backendPkg = JSON.parse(fs.readFileSync('backend/package.json', 'utf8'));
  const frontendPkg = JSON.parse(fs.readFileSync('frontend/package.json', 'utf8'));

  console.log('✅ Root package.json');
  console.log('✅ Backend package.json');
  console.log('✅ Frontend package.json');

  console.log('\n🚀 Available scripts:');
  console.log(`   npm run dev - Start both services in development mode`);
  console.log(`   npm run build - Build both services for production`);
  console.log(`   npm run start - Start backend in production mode`);
  console.log(`   npm run install:all - Install all dependencies`);

} catch (error) {
  console.log('❌ Error reading package.json files:', error.message);
  structureOk = false;
}

console.log('\n🔧 Next steps:');
if (structureOk) {
  console.log('1. Copy env.example files to .env in both backend and frontend directories');
  console.log('2. Add your Slack app credentials to backend/.env');
  console.log('3. Run: npm run install:all');
  console.log('4. Run: npm run dev');
  console.log('\n🎉 Setup looks good! You can now configure your Slack app.');
} else {
  console.log('❌ Some files are missing. Please check the project structure.');
}

console.log('\n📚 For detailed setup instructions, see README.md'); 
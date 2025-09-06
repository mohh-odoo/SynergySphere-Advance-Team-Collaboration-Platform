#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up SynergySphere...\n');

// Create .env file for backend
const backendEnvPath = path.join(__dirname, 'backend', '.env');
const backendEnvExamplePath = path.join(__dirname, 'backend', 'env.example');

if (!fs.existsSync(backendEnvPath) && fs.existsSync(backendEnvExamplePath)) {
  console.log('📝 Creating backend .env file...');
  const envContent = fs.readFileSync(backendEnvExamplePath, 'utf8');
  fs.writeFileSync(backendEnvPath, envContent);
  console.log('✅ Backend .env file created');
}

// Install dependencies
console.log('\n📦 Installing dependencies...');

try {
  console.log('Installing root dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  
  console.log('Installing backend dependencies...');
  execSync('cd backend && npm install', { stdio: 'inherit' });
  
  console.log('Installing frontend dependencies...');
  execSync('cd frontend && npm install', { stdio: 'inherit' });
  
  console.log('✅ All dependencies installed successfully!');
} catch (error) {
  console.error('❌ Error installing dependencies:', error.message);
  process.exit(1);
}

console.log('\n🎉 Setup complete!');
console.log('\n📋 Next steps:');
console.log('1. Make sure MongoDB is running on your system');
console.log('2. Update the MongoDB connection string in backend/.env if needed');
console.log('3. Run "npm run dev" to start both frontend and backend servers');
console.log('4. Open http://localhost:3000 in your browser');
console.log('\n🔧 Available commands:');
console.log('- npm run dev: Start both frontend and backend');
console.log('- npm run server: Start only backend');
console.log('- npm run client: Start only frontend');
console.log('- npm run build: Build frontend for production');
console.log('\n📚 For more information, check the README.md file');

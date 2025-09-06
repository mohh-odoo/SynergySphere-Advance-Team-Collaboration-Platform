#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 SynergySphere Team Setup\n');

// Check if .env already exists
const backendEnvPath = path.join(__dirname, 'backend', '.env');
const backendEnvExamplePath = path.join(__dirname, 'backend', 'env.example');

if (fs.existsSync(backendEnvPath)) {
  console.log('⚠️  Backend .env file already exists. Skipping creation.');
} else if (fs.existsSync(backendEnvExamplePath)) {
  console.log('📝 Creating backend .env file from template...');
  const envContent = fs.readFileSync(backendEnvExamplePath, 'utf8');
  fs.writeFileSync(backendEnvPath, envContent);
  console.log('✅ Backend .env file created');
  console.log('🔧 Please update the MongoDB connection string in backend/.env');
} else {
  console.log('❌ No env.example file found. Creating basic .env file...');
  const basicEnvContent = `# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/synergysphere

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production

# CORS Origin
CLIENT_URL=http://localhost:3000`;
  
  fs.writeFileSync(backendEnvPath, basicEnvContent);
  console.log('✅ Basic .env file created');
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

console.log('\n🎉 Team setup complete!');
console.log('\n📋 Next steps:');
console.log('1. Update MongoDB connection in backend/.env');
console.log('2. Start MongoDB service (local or use Atlas)');
console.log('3. Run "npm run dev" to start the application');
console.log('4. Open http://localhost:3000 in your browser');
console.log('\n📚 For detailed instructions, check TEAM_SETUP.md');

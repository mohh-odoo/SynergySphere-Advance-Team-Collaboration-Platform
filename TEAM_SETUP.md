# 🚀 SynergySphere - Team Setup Guide

## 📋 Quick Start for Team Members

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd SynergySphere-Advance-Team-Collaboration-Platform
```

### 2. Install Dependencies
```bash
npm run install-all
```

### 3. Set Up Environment Variables

#### Backend Environment Setup
Create `backend/.env` file with the following content:
```bash
# Server Configuration
PORT=5000
NODE_ENV=development

# Database - Choose one option below:

# Option 1: Local MongoDB
MONGODB_URI=mongodb://localhost:27017/synergysphere

# Option 2: MongoDB Atlas (Cloud) - Replace with your connection string
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/synergysphere?retryWrites=true&w=majority

# JWT Secret - Change this to a secure random string
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production

# CORS Origin
CLIENT_URL=http://localhost:3000
```

### 4. Database Setup

#### Option A: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use the local connection string in `.env`

#### Option B: MongoDB Atlas (Recommended for Teams)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get connection string and update `MONGODB_URI` in `.env`
4. Share cluster access with team members

### 5. Start the Application
```bash
npm run dev
```

This will start:
- Backend server: http://localhost:5000
- Frontend app: http://localhost:3000

## 🔧 Available Commands

- `npm run dev` - Start both frontend and backend
- `npm run server` - Start only backend
- `npm run client` - Start only frontend
- `npm run build` - Build for production
- `npm run install-all` - Install all dependencies

## 📁 Project Structure

```
synergysphere/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Main application pages
│   │   ├── contexts/       # React contexts (Auth, Socket)
│   │   └── ...
│   └── package.json
├── backend/                 # Express.js backend
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── env.example         # Environment template
│   └── package.json
├── package.json            # Root package.json
├── setup.js               # Automated setup script
└── README.md              # Main documentation
```

## 🔐 Environment Variables Explained

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/synergysphere` |
| `JWT_SECRET` | Secret key for JWT tokens | `your_secret_key_here` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:3000` |

## 🚨 Important Notes

1. **Never commit `.env` files** - They contain sensitive information
2. **Use `env.example` files** as templates for team members
3. **Change JWT_SECRET** to a secure random string in production
4. **Share MongoDB Atlas credentials** securely with team members

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check connection string format
- Verify network access (for Atlas)

### Port Already in Use
- Change `PORT` in `.env` file
- Kill existing processes on ports 3000/5000

### Dependencies Issues
- Delete `node_modules` and run `npm run install-all`
- Clear npm cache: `npm cache clean --force`

## 👥 Team Collaboration

### Git Workflow
1. Create feature branches: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -m "Add feature description"`
3. Push to remote: `git push origin feature/your-feature`
4. Create pull request for review

### Code Standards
- Use consistent formatting
- Add comments for complex logic
- Follow existing file structure
- Test changes before committing

## 📞 Support

If you encounter issues:
1. Check this setup guide
2. Review error messages in terminal
3. Check MongoDB connection
4. Verify environment variables
5. Contact team lead for assistance

---

**Happy Coding! 🎉**

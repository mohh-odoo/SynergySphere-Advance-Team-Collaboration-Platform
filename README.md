# SynergySphere - Advanced Team Collaboration Platform

## Overview
SynergySphere is an intelligent team collaboration platform designed to address common pain points in team management and communication. It serves as a "central nervous system" for teams, providing proactive insights and seamless collaboration tools.

## Key Features
- **User Management**: Secure registration and authentication
- **Project Management**: Create and manage multiple projects
- **Task Management**: Assign tasks with due dates and status tracking
- **Team Collaboration**: Add team members and manage project access
- **Communication**: Project-specific threaded discussions
- **Notifications**: Real-time notifications for important events
- **Responsive Design**: Works seamlessly on desktop and mobile

## Tech Stack
- **Frontend**: React.js with modern hooks and context
- **Backend**: Express.js with RESTful APIs
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT-based authentication
- **Real-time**: Socket.io for live updates

## Project Structure
```
synergysphere/
├── frontend/          # React application
├── backend/           # Express.js server
├── package.json       # Root package.json for scripts
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### For Team Members
If you're joining an existing team, use the team setup guide:
```bash
node team-setup.js
```
Then follow the instructions in [TEAM_SETUP.md](./TEAM_SETUP.md)

### Quick Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SynergySphere-Advance-Team-Collaboration-Platform
   ```

2. **Run the setup script**
   ```bash
   node setup.js
   ```
   This will automatically:
   - Install all dependencies
   - Create the backend .env file
   - Set up the project structure

3. **Configure MongoDB**
   - Make sure MongoDB is running on your system
   - Update the MongoDB connection string in `backend/.env` if needed
   - Default connection: `mongodb://localhost:27017/synergysphere`

4. **Start the development servers**
   ```bash
   npm run dev
   ```

This will start both the backend server (port 5000) and frontend development server (port 3000).

### Manual Setup (Alternative)

If you prefer to set up manually:

1. **Install dependencies**
   ```bash
   npm run install-all
   ```

2. **Set up environment variables**
   - Copy `backend/env.example` to `backend/.env`
   - Update the MongoDB connection string and JWT secret

3. **Start the servers**
   ```bash
   npm run dev
   ```

## Available Commands

- `npm run dev` - Start both frontend and backend servers
- `npm run server` - Start only the backend server
- `npm run client` - Start only the frontend server
- `npm run build` - Build frontend for production
- `npm run install-all` - Install dependencies for all packages

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Projects
- `GET /api/projects` - Get user's projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Tasks
- `GET /api/projects/:projectId/tasks` - Get project tasks
- `POST /api/projects/:projectId/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Team Management
- `POST /api/projects/:id/members` - Add team member
- `DELETE /api/projects/:id/members/:userId` - Remove team member

## Contributing
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License
MIT License - see LICENSE file for details

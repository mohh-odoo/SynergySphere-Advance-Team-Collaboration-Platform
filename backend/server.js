const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const socketIo = require("socket.io");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const projectRoutes = require("./routes/projects");
const taskRoutes = require("./routes/tasks");
const userRoutes = require("./routes/users");
const noteRoutes = require("./routes/notes");
const draftCommentRoutes = require("./routes/draftComments");

// Import notification service and scheduler
const NotificationService = require('./services/notificationService');
const Scheduler = require('./services/scheduler');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/synergysphere")
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Initialize notification service and scheduler
const notificationService = new NotificationService(io);
const scheduler = new Scheduler(io);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/draft-comments", draftCommentRoutes);
app.use("/api/notifications", require("./routes/notifications"));

// Socket.io for real-time communication
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Middleware to authenticate socket connections
  socket.use((packet, next) => {
    const token = socket.handshake.auth.token;
    console.log("Socket authentication attempt, token present:", !!token);
    if (!token) {
      console.log("No token provided for socket authentication");
      return next(new Error("Authentication error: No token provided"));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      socket.user = decoded;
      console.log("Socket authenticated for user:", decoded.userId);
      next();
    } catch (err) {
      console.log("Socket authentication failed:", err.message);
      next(new Error("Authentication error: Invalid token"));
    }
  });

  // Join user room for notifications
  socket.on("join-user-room", () => {
    socket.join(`user-${socket.userId}`);
    console.log(`User ${socket.userId} joined their notification room`);
  });

  // Join project room
  socket.on("join-project", (projectId) => {
    socket.join(projectId);
    console.log(`User ${socket.userId} joined project ${projectId}`);
  });

  // Leave project room
  socket.on("leave-project", (projectId) => {
    socket.leave(projectId);
    console.log(`User ${socket.userId} left project ${projectId}`);
  });

  // Join project chat room with authentication
  socket.on("join-project-chat", async (data) => {
    try {
      console.log("Join project chat request:", data);
      const { projectId, userId } = data;

      // Verify user is a team member using the same logic as API endpoints
      const project = await Project.findOne({
        _id: projectId,
        $or: [{ owner: userId }, { "members.user": userId }],
      });

      console.log("Project found for chat:", !!project);
      if (!project) {
        console.log("Project not found or access denied for user:", userId);
        socket.emit("error", { message: "Project not found or access denied" });
        return;
      }

      socket.join(`project-${projectId}`);
      socket.projectId = projectId;
      console.log(`User ${userId} joined project chat ${projectId}`);

      // Notify others that user joined
      socket.to(`project-${projectId}`).emit("user-joined-chat", {
        userId: userId,
        userName: socket.user.name,
      });
    } catch (error) {
      console.error("Join project chat error:", error);
      socket.emit("error", { message: "Failed to join chat" });
    }
  });

  // Leave project chat room
  socket.on("leave-project-chat", (data) => {
    const { projectId, userId } = data;
    socket.leave(`project-${projectId}`);
    delete socket.projectId;
    console.log(`User ${userId} left project chat ${projectId}`);

    // Notify others that user left
    socket.to(`project-${projectId}`).emit("user-left-chat", {
      userId: userId,
      userName: socket.user.name,
    });
  });

  // Handle typing indicators
  socket.on("typing", (data) => {
    console.log("Received typing event:", data);
    const { projectId, userId, userName } = data;
    console.log(
      `Emitting user-typing to project-${projectId} for user ${userName}`
    );
    socket.to(`project-${projectId}`).emit("user-typing", {
      userId: userId,
      userName: userName,
    });
  });

  // Handle stop typing
  socket.on("stop-typing", (data) => {
    const { projectId, userId } = data;
    socket.to(`project-${projectId}`).emit("user-stopped-typing", {
      userId: userId,
    });
  });

  // Handle task updates
  socket.on("task-update", (data) => {
    socket.to(data.projectId).emit("task-updated", data);
  });

  // Handle new messages (legacy support)
  socket.on("new-message", (data) => {
    socket.to(data.projectId).emit("message-received", data);
  });

  // Handle send message
  socket.on("send-message", (data) => {
    console.log("Received send-message event:", data);
    const { projectId, message } = data;
    console.log(`Emitting new-message to project-${projectId}`);
    socket.to(`project-${projectId}`).emit("new-message", message);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);

    // Notify project chat users if they were in a chat
    if (socket.projectId) {
      socket.to(`project-${socket.projectId}`).emit("user-left-chat", {
        userId: socket.userId,
        userName: socket.user.name,
      });
    }
  });

  // Error handling
  socket.on("error", (error) => {
    console.error("Socket error:", error);
  });
});

// Make io and notification service accessible to routes
app.set("io", io);
app.set("notificationService", notificationService);

// Start scheduler
scheduler.start();

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "SynergySphere API is running",
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "development" ? err.message : {},
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  scheduler.stop();
  server.close(() => {
    console.log('Process terminated');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  scheduler.stop();
  server.close(() => {
    console.log('Process terminated');
  });
});

const express = require("express");
const { body, validationResult } = require("express-validator");
const Task = require("../models/Task");
const Project = require("../models/Project");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

// @route   GET /api/tasks
// @desc    Get user's tasks (across all projects)
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    const { status, project, assignee, dueDate } = req.query;

    // Build query
    const query = { isArchived: false };

    // Get user's projects
    const userProjects = await Project.find({
      $or: [{ owner: req.user.userId }, { "members.user": req.user.userId }],
    }).select("_id");

    const projectIds = userProjects.map((p) => p._id);
    query.project = { $in: projectIds };

    if (status) {
      query.status = status;
    }

    if (project) {
      query.project = project;
    }

    if (assignee) {
      query.assignee = assignee;
    }

    if (dueDate) {
      const date = new Date(dueDate);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      query.dueDate = { $gte: date, $lt: nextDay };
    }

    const tasks = await Task.find(query)
      .populate("project", "name color")
      .populate("assignee", "name email avatar")
      .populate("creator", "name email avatar")
      .populate("comments.author", "name email avatar")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        tasks,
      },
    });
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching tasks",
    });
  }
});

// @route   GET /api/tasks/projects/:projectId
// @desc    Get tasks for a specific project
// @access  Private
router.get("/projects/:projectId", auth, async (req, res) => {
  try {
    const { projectId } = req.params;
    const { status, assignee, startDate, endDate } = req.query;

    // Check if user has access to the project
    const project = await Project.findOne({
      _id: projectId,
      $or: [{ owner: req.user.userId }, { "members.user": req.user.userId }],
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or access denied",
      });
    }

    // Build query
    const query = { project: projectId, isArchived: false };

    if (status) {
      query.status = status;
    }

    if (assignee) {
      query.assignee = assignee;
    }

    // Add date range filter for calendar view
    if (startDate && endDate) {
      query.dueDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const tasks = await Task.find(query)
      .populate("assignee", "name email avatar")
      .populate("creator", "name email avatar")
      .populate("comments.author", "name email avatar")
      .sort({ dueDate: 1, position: 1, createdAt: -1 });

    res.json({
      success: true,
      data: {
        tasks,
      },
    });
  } catch (error) {
    console.error("Get project tasks error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching project tasks",
    });
  }
});

// @route   POST /api/tasks/projects/:projectId
// @desc    Create a new task
// @access  Private
router.post(
  "/projects/:projectId",
  [
    auth,
    body("title")
      .trim()
      .isLength({ min: 1, max: 200 })
      .withMessage(
        "Task title is required and must be less than 200 characters"
      ),
    body("description")
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage("Description cannot exceed 2000 characters"),
    body("assignee").optional().isMongoId().withMessage("Invalid assignee ID"),
    body("dueDate")
      .optional()
      .isISO8601()
      .withMessage("Invalid due date format"),
    body("priority")
      .optional()
      .isIn(["Low", "Medium", "High", "Critical"])
      .withMessage("Invalid priority level"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
      }

      const { projectId } = req.params;
      const { title, description, assignee, dueDate, priority, tags } =
        req.body;

      // Check if user has access to the project
      const project = await Project.findOne({
        _id: projectId,
        $or: [{ owner: req.user.userId }, { "members.user": req.user.userId }],
      });

      if (!project) {
        return res.status(404).json({
          success: false,
          message: "Project not found or access denied",
        });
      }

      // Get the next position
      const lastTask = await Task.findOne({ project: projectId }).sort({
        position: -1,
      });
      const position = lastTask ? lastTask.position + 1 : 0;

      const task = new Task({
        title,
        description,
        project: projectId,
        creator: req.user.userId,
        assignee: assignee || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        priority: priority || "Medium",
        tags: tags || [],
        position,
      });

      await task.save();

      // Update project last activity
      project.lastActivity = new Date();
      await project.save();

      // Populate the task data
      await task.populate([
        { path: "project", select: "name color" },
        { path: "assignee", select: "name email avatar" },
        { path: "creator", select: "name email avatar" },
      ]);

      // Send notification for task creation
      const notificationService = req.app.get('notificationService');
      const creator = await User.findById(req.user.userId);
      await notificationService.notifyTaskCreated(task, creator);

      // Emit real-time update
      const io = req.app.get("io");
      io.to(projectId).emit("task-created", task);

      res.status(201).json({
        success: true,
        message: "Task created successfully",
        data: {
          task,
        },
      });
    } catch (error) {
      console.error("Create task error:", error);
      res.status(500).json({
        success: false,
        message: "Server error creating task",
      });
    }
  }
);

// @route   GET /api/tasks/:id
// @desc    Get task details
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("project", "name color")
      .populate("assignee", "name email avatar")
      .populate("creator", "name email avatar")
      .populate("comments.author", "name email avatar")
      .populate("watchers", "name email avatar");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Check if user has access to the project
    const project = await Project.findOne({
      _id: task.project._id,
      $or: [{ owner: req.user.userId }, { "members.user": req.user.userId }],
    });

    if (!project) {
      return res.status(403).json({
        success: false,
        message: "Access denied to this task",
      });
    }

    res.json({
      success: true,
      data: {
        task,
      },
    });
  } catch (error) {
    console.error("Get task error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching task",
    });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Update task
// @access  Private
router.put(
  "/:id",
  [
    auth,
    body("title")
      .optional()
      .trim()
      .isLength({ min: 1, max: 200 })
      .withMessage("Task title must be less than 200 characters"),
    body("description")
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage("Description cannot exceed 2000 characters"),
    body("status")
      .optional()
      .isIn(["Open", "InProgress", "Completed", "OnHold", "Cancelled"])
      .withMessage("Invalid status"),
    body("assignee").optional().isMongoId().withMessage("Invalid assignee ID"),
    body("dueDate")
      .optional()
      .isISO8601()
      .withMessage("Invalid due date format"),
    body("priority")
      .optional()
      .isIn(["Low", "Medium", "High", "Critical"])
      .withMessage("Invalid priority level"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
      }

      const task = await Task.findById(req.params.id);
      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      // Check if user has access to the project
      const project = await Project.findOne({
        _id: task.project,
        $or: [{ owner: req.user.userId }, { "members.user": req.user.userId }],
      });

      if (!project) {
        return res.status(403).json({
          success: false,
          message: "Access denied to this task",
        });
      }

      // Update allowed fields
      const allowedUpdates = [
        "title",
        "description",
        "assignee",
        "dueDate",
        "priority",
        "tags",
      ];
      allowedUpdates.forEach((field) => {
        if (req.body[field] !== undefined) {
          if (field === "dueDate" && req.body[field]) {
            task[field] = new Date(req.body[field]);
          } else {
            task[field] = req.body[field];
          }
        }
      });

      // Handle status update separately to trigger activity log
      if (req.body.status && req.body.status !== task.status) {
        task.updateStatus(req.body.status, req.user.userId);
      }

      await task.save();

      // Update project last activity
      project.lastActivity = new Date();
      await project.save();

      // Populate the task data
      await task.populate([
        { path: "project", select: "name color" },
        { path: "assignee", select: "name email avatar" },
        { path: "creator", select: "name email avatar" },
        { path: "comments.author", select: "name email avatar" },
      ]);

      // Send notifications for task updates
      const notificationService = req.app.get('notificationService');
      const updatedBy = await User.findById(req.user.userId);
      
      // Check for assignment change
      if (req.body.assignee && req.body.assignee !== task.assignee?.toString()) {
        const newAssignee = await User.findById(req.body.assignee);
        if (newAssignee) {
          await notificationService.notifyTaskAssigned(task, newAssignee, updatedBy);
        }
      }
      
      // Check for status change to completed
      if (req.body.status === 'Completed' && task.status !== 'Completed') {
        await notificationService.notifyTaskCompleted(task, updatedBy);
      }
      
      // Notify about general updates
      const changes = Object.keys(req.body).filter(key => 
        req.body[key] !== undefined && 
        req.body[key] !== task[key]?.toString()
      );
      if (changes.length > 0) {
        await notificationService.notifyTaskUpdated(task, updatedBy, changes);
      }

      // Emit real-time update
      const io = req.app.get("io");
      io.to(task.project.toString()).emit("task-updated", task);

      res.json({
        success: true,
        message: "Task updated successfully",
        data: {
          task,
        },
      });
    } catch (error) {
      console.error("Update task error:", error);
      res.status(500).json({
        success: false,
        message: "Server error updating task",
      });
    }
  }
);

// @route   DELETE /api/tasks/:id
// @desc    Delete task
// @access  Private
router.delete("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Check if user has access to the project
    const project = await Project.findOne({
      _id: task.project,
      $or: [
        { owner: req.user.userId },
        {
          "members.user": req.user.userId,
          "members.permissions.canEdit": true,
        },
      ],
    });

    if (!project) {
      return res.status(403).json({
        success: false,
        message: "Access denied to this task",
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    // Update project last activity
    project.lastActivity = new Date();
    await project.save();

    // Emit real-time update
    const io = req.app.get("io");
    io.to(task.project.toString()).emit("task-deleted", {
      taskId: req.params.id,
    });

    res.json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({
      success: false,
      message: "Server error deleting task",
    });
  }
});

// @route   POST /api/tasks/:id/comments
// @desc    Add comment to task
// @access  Private
router.post(
  "/:id/comments",
  [
    auth,
    body("content")
      .trim()
      .isLength({ min: 1, max: 1000 })
      .withMessage(
        "Comment content is required and must be less than 1000 characters"
      ),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
      }

      const task = await Task.findById(req.params.id);
      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      // Check if user has access to the project
      const project = await Project.findOne({
        _id: task.project,
        $or: [{ owner: req.user.userId }, { "members.user": req.user.userId }],
      });

      if (!project) {
        return res.status(403).json({
          success: false,
          message: "Access denied to this task",
        });
      }

      task.addComment(req.body.content, req.user.userId);
      await task.save();

      // Update project last activity
      project.lastActivity = new Date();
      await project.save();

      // Populate the task data
      await task.populate([
        { path: "project", select: "name color" },
        { path: "assignee", select: "name email avatar" },
        { path: "creator", select: "name email avatar" },
        { path: "comments.author", select: "name email avatar" },
      ]);

      // Emit real-time update
      const io = req.app.get("io");
      io.to(task.project.toString()).emit("task-commented", task);

      res.json({
        success: true,
        message: "Comment added successfully",
        data: {
          task,
        },
      });
    } catch (error) {
      console.error("Add comment error:", error);
      res.status(500).json({
        success: false,
        message: "Server error adding comment",
      });
    }
  }
);

// @route   GET /api/tasks/assigned-by-me
// @desc    Get tasks assigned by the current user
// @access  Private
router.get("/assigned-by-me", auth, async (req, res) => {
  try {
    const { status, project } = req.query;

    // Build query for tasks created by the user
    const query = {
      creator: req.user.userId,
      isArchived: false,
    };

    if (status) {
      query.status = status;
    }

    if (project) {
      query.project = project;
    }

    const tasks = await Task.find(query)
      .populate("project", "name color")
      .populate("assignee", "name email avatar")
      .populate("creator", "name email avatar")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        tasks,
      },
    });
  } catch (error) {
    console.error("Get assigned tasks error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching assigned tasks",
    });
  }
});

// @route   GET /api/tasks/status-updates
// @desc    Get project status updates
// @access  Private
router.get("/status-updates", auth, async (req, res) => {
  try {
    // Get user's projects
    const userProjects = await Project.find({
      $or: [{ owner: req.user.userId }, { "members.user": req.user.userId }],
    }).select("_id name color description lastActivity");

    // Get task counts for each project
    const projectIds = userProjects.map((p) => p._id);
    const taskCounts = await Task.aggregate([
      {
        $match: {
          project: { $in: projectIds },
          isArchived: false,
        },
      },
      {
        $group: {
          _id: { project: "$project", status: "$status" },
          count: { $sum: 1 },
        },
      },
    ]);

    // Calculate progress for each project
    const statusUpdates = userProjects.map((project) => {
      const projectTasks = taskCounts.filter(
        (tc) => tc._id.project.toString() === project._id.toString()
      );
      const totalTasks = projectTasks.reduce((sum, tc) => sum + tc.count, 0);
      const completedTasks =
        projectTasks.find((tc) => tc._id.status === "Completed")?.count || 0;
      const progress =
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      // Determine status
      let status = "On Track";
      if (progress === 100) {
        status = "Completed";
      } else if (progress < 30) {
        status = "Behind Schedule";
      }

      return {
        project: {
          _id: project._id,
          name: project.name,
          color: project.color,
          description: project.description,
        },
        totalTasks,
        completedTasks,
        progress,
        status,
        lastActivity: project.lastActivity,
      };
    });

    res.json({
      success: true,
      data: {
        statusUpdates,
      },
    });
  } catch (error) {
    console.error("Get status updates error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching status updates",
    });
  }
});

module.exports = router;

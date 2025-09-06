const express = require("express");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const Project = require("../models/Project");
const auth = require("../middleware/auth");

const router = express.Router();

// @route   GET /api/users/debug
// @desc    Debug route to check users in database
// @access  Private
router.get("/debug", auth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const allUsers = await User.find().select("name email isActive").limit(5);

    res.json({
      success: true,
      debug: {
        totalUsers,
        activeUsers,
        sampleUsers: allUsers,
      },
    });
  } catch (error) {
    console.error("Debug users error:", error);
    res.status(500).json({
      success: false,
      message: "Debug error",
      error: error.message,
    });
  }
});

// @route   GET /api/users/search
// @desc    Search users by name or email
// @access  Private
router.get("/search", auth, async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Search query must be at least 2 characters long",
      });
    }

    const users = await User.find({
      $and: [
        { isActive: true },
        { _id: { $ne: req.user.userId } }, // Exclude current user
        {
          $or: [
            { name: { $regex: q, $options: "i" } },
            { email: { $regex: q, $options: "i" } },
          ],
        },
      ],
    })
      .select("name email avatar")
      .limit(10);

    res.json({
      success: true,
      data: {
        users,
      },
    });
  } catch (error) {
    console.error("Search users error:", error);
    res.status(500).json({
      success: false,
      message: "Server error searching users",
    });
  }
});

// @route   GET /api/users
// @desc    Get all users (for team management)
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    const { page = 1, limit = 50, search } = req.query;
    const skip = (page - 1) * limit;

    // Build search query
    const query = { isActive: true };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    console.log("Fetching users with query:", query); // Debug log

    const users = await User.find(query)
      .select("name email avatar role isActive createdAt")
      .sort({ name: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    console.log(`Found ${users.length} users out of ${total} total`); // Debug log

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
        },
      },
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching users",
    });
  }
});

// @route   GET /api/users/collaborators
// @desc    Get frequent collaborators for the current user
// @access  Private
router.get("/collaborators", auth, async (req, res) => {
  try {
    // Get user's projects
    const userProjects = await Project.find({
      $or: [{ owner: req.user.userId }, { "members.user": req.user.userId }],
    }).select("_id");

    const projectIds = userProjects.map((p) => p._id);

    // Get collaborators from projects and tasks
    const collaborators = await User.aggregate([
      {
        $match: {
          _id: { $ne: req.user.userId }, // Exclude current user
          isActive: true,
        },
      },
      {
        $lookup: {
          from: "projects",
          let: { userId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $in: ["$_id", projectIds] },
                    {
                      $or: [
                        { $eq: ["$owner", "$$userId"] },
                        { $in: ["$$userId", "$members.user"] },
                      ],
                    },
                  ],
                },
              },
            },
          ],
          as: "projects",
        },
      },
      {
        $lookup: {
          from: "tasks",
          let: { userId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $in: ["$project", projectIds] },
                    {
                      $or: [
                        { $eq: ["$creator", "$$userId"] },
                        { $eq: ["$assignee", "$$userId"] },
                      ],
                    },
                  ],
                },
              },
            },
          ],
          as: "tasks",
        },
      },
      {
        $addFields: {
          collaborationScore: {
            $add: [
              { $multiply: [{ $size: "$projects" }, 2] }, // Projects count * 2
              { $size: "$tasks" }, // Tasks count * 1
            ],
          },
        },
      },
      {
        $match: {
          collaborationScore: { $gt: 0 },
        },
      },
      {
        $sort: { collaborationScore: -1, name: 1 },
      },
      {
        $limit: 10,
      },
      {
        $project: {
          _id: 1,
          name: 1,
          email: 1,
          avatar: 1,
          collaborationScore: 1,
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        collaborators,
      },
    });
  } catch (error) {
    console.error("Get collaborators error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching collaborators",
    });
  }
});

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      "name email avatar role isActive"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      data: {
        user,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching user",
    });
  }
});

// @route   GET /api/users/:id/projects
// @desc    Get user's projects
// @access  Private
router.get("/:id/projects", auth, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is requesting their own projects or has admin access
    if (id !== req.user.userId && req.user.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const projects = await Project.find({
      $or: [{ owner: id }, { "members.user": id }],
    })
      .populate("owner", "name email avatar")
      .populate("members.user", "name email avatar")
      .sort({ lastActivity: -1 });

    res.json({
      success: true,
      data: {
        projects,
      },
    });
  } catch (error) {
    console.error("Get user projects error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching user projects",
    });
  }
});

module.exports = router;

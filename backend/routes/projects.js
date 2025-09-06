const express = require('express');
const { body, validationResult } = require('express-validator');
const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/projects
// @desc    Get user's projects
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.user.userId },
        { 'members.user': req.user.userId }
      ]
    })
    .populate('owner', 'name email avatar')
    .populate('members.user', 'name email avatar')
    .sort({ lastActivity: -1 });

    // Add task counts to each project
    const projectsWithCounts = await Promise.all(
      projects.map(async (project) => {
        const taskCount = await Task.countDocuments({ 
          project: project._id, 
          isArchived: false 
        });
        return {
          ...project.toObject(),
          taskCount
        };
      })
    );

    res.json({
      success: true,
      data: {
        projects: projectsWithCounts
      }
    });

  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching projects'
    });
  }
});

// @route   POST /api/projects
// @desc    Create a new project
// @access  Private
router.post('/', [
  auth,
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Project name is required and must be less than 100 characters'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body('color').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Color must be a valid hex color')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, description, color, visibility, initialMembers } = req.body;

    // Create project with owner as first member
    const project = new Project({
      name,
      description,
      color: color || '#8B5CF6',
      owner: req.user.userId,
      visibility: visibility || 'private',
      members: [{
        user: req.user.userId,
        role: 'owner',
        permissions: {
          canEdit: true,
          canDelete: true,
          canManageMembers: true
        }
      }]
    });

    // Add initial members if provided
    if (initialMembers && Array.isArray(initialMembers)) {
      for (const member of initialMembers) {
        // Verify user exists
        const user = await User.findById(member.userId);
        if (user && member.userId !== req.user.userId) {
          project.addMember(member.userId, member.role || 'member');
        }
      }
    }

    await project.save();

    // Populate the project data
    await project.populate([
      { path: 'owner', select: 'name email avatar' },
      { path: 'members.user', select: 'name email avatar' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: {
        project
      }
    });

  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating project'
    });
  }
});

// @route   GET /api/projects/:id
// @desc    Get project details
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      $or: [
        { owner: req.user.userId },
        { 'members.user': req.user.userId }
      ]
    })
    .populate('owner', 'name email avatar')
    .populate('members.user', 'name email avatar');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Get task counts by status
    const taskCounts = await Task.aggregate([
      { $match: { project: project._id, isArchived: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const taskCountsByStatus = taskCounts.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        project: {
          ...project.toObject(),
          taskCounts: taskCountsByStatus
        }
      }
    });

  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching project'
    });
  }
});

// @route   PUT /api/projects/:id
// @desc    Update project
// @access  Private
router.put('/:id', [
  auth,
  body('name').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Project name must be less than 100 characters'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body('color').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Color must be a valid hex color')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const project = await Project.findOne({
      _id: req.params.id,
      $or: [
        { owner: req.user.userId },
        { 'members.user': req.user.userId, 'members.permissions.canEdit': true }
      ]
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or insufficient permissions'
      });
    }

    // Update allowed fields
    const allowedUpdates = ['name', 'description', 'color', 'status', 'visibility', 'isFavorite'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        project[field] = req.body[field];
      }
    });

    project.lastActivity = new Date();
    await project.save();

    await project.populate([
      { path: 'owner', select: 'name email avatar' },
      { path: 'members.user', select: 'name email avatar' }
    ]);

    res.json({
      success: true,
      message: 'Project updated successfully',
      data: {
        project
      }
    });

  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating project'
    });
  }
});

// @route   DELETE /api/projects/:id
// @desc    Delete project
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      $or: [
        { owner: req.user.userId },
        { 'members.user': req.user.userId, 'members.permissions.canDelete': true }
      ]
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or insufficient permissions'
      });
    }

    // Delete all tasks in the project
    await Task.deleteMany({ project: project._id });

    // Delete the project
    await Project.findByIdAndDelete(project._id);

    res.json({
      success: true,
      message: 'Project deleted successfully'
    });

  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting project'
    });
  }
});

// @route   POST /api/projects/:id/members
// @desc    Add member to project
// @access  Private
router.post('/:id/members', [
  auth,
  body('userId').isMongoId().withMessage('Valid user ID is required'),
  body('role').optional().isIn(['admin', 'member', 'viewer']).withMessage('Invalid role')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const project = await Project.findOne({
      _id: req.params.id,
      $or: [
        { owner: req.user.userId },
        { 'members.user': req.user.userId, 'members.permissions.canManageMembers': true }
      ]
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or insufficient permissions'
      });
    }

    const { userId, role = 'member' } = req.body;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is already a member
    if (project.isMember(userId)) {
      return res.status(400).json({
        success: false,
        message: 'User is already a member of this project'
      });
    }

    // Add member
    project.addMember(userId, role);
    project.lastActivity = new Date();
    await project.save();

    await project.populate([
      { path: 'owner', select: 'name email avatar' },
      { path: 'members.user', select: 'name email avatar' }
    ]);

    // Emit real-time update
    const io = req.app.get('io');
    io.to(project._id.toString()).emit('member-added', {
      project: project,
      member: user,
      addedBy: req.user.user
    });

    res.json({
      success: true,
      message: 'Member added successfully',
      data: {
        project
      }
    });

  } catch (error) {
    console.error('Add member error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding member'
    });
  }
});

// @route   GET /api/projects/:id/available-users
// @desc    Get users available to add to project
// @access  Private
router.get('/:id/available-users', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { search } = req.query;

    // Check if user has access to the project
    const project = await Project.findOne({
      _id: id,
      $or: [
        { owner: req.user.userId },
        { 'members.user': req.user.userId, 'members.permissions.canManageMembers': true }
      ]
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or insufficient permissions'
      });
    }

    // Get current member IDs
    const currentMemberIds = project.members.map(member => member.user.toString());
    currentMemberIds.push(project.owner.toString());

    // Build search query
    const query = {
      _id: { $nin: currentMemberIds },
      isActive: true
    };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const availableUsers = await User.find(query)
      .select('name email avatar role')
      .sort({ name: 1 })
      .limit(20);

    res.json({
      success: true,
      data: {
        users: availableUsers
      }
    });

  } catch (error) {
    console.error('Get available users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching available users'
    });
  }
});

// @route   DELETE /api/projects/:id/members/:userId
// @desc    Remove member from project
// @access  Private
router.delete('/:id/members/:userId', auth, async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      $or: [
        { owner: req.user.userId },
        { 'members.user': req.user.userId, 'members.permissions.canManageMembers': true }
      ]
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or insufficient permissions'
      });
    }

    // Cannot remove the owner
    if (project.owner.toString() === req.params.userId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove project owner'
      });
    }

    // Remove member
    project.removeMember(req.params.userId);
    project.lastActivity = new Date();
    await project.save();

    await project.populate([
      { path: 'owner', select: 'name email avatar' },
      { path: 'members.user', select: 'name email avatar' }
    ]);

    res.json({
      success: true,
      message: 'Member removed successfully',
      data: {
        project
      }
    });

  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error removing member'
    });
  }
});

module.exports = router;

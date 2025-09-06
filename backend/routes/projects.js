const express = require('express');
const { body, validationResult } = require('express-validator');
const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const Message = require('../models/Message');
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

    // Send notification for project creation
    const notificationService = req.app.get('notificationService');
    const creator = await User.findById(req.user.userId);
    await notificationService.notifyProjectCreated(project, creator);

    // Send notifications to initial members
    if (initialMembers && Array.isArray(initialMembers)) {
      for (const member of initialMembers) {
        const memberUser = await User.findById(member.userId);
        if (memberUser && member.userId !== req.user.userId) {
          await notificationService.notifyProjectMemberAdded(project, memberUser, creator);
        }
      }
    }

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

    // Send notification to the new member
    const notificationService = req.app.get('notificationService');
    const addedBy = await User.findById(req.user.userId);
    await notificationService.notifyProjectMemberAdded(project, user, addedBy);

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

// @route   GET /api/projects/:id/messages
// @desc    Get project messages
// @access  Private
router.get('/:id/messages', auth, async (req, res) => {
  try {
    // Use the same logic as the project fetching endpoint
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
        message: 'Project not found or access denied'
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const messages = await Message.find({
      project: req.params.id,
      isDeleted: false
    })
    .populate('sender', 'name email avatar')
    .populate('replyTo', 'content senderName')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    const totalMessages = await Message.countDocuments({
      project: req.params.id,
      isDeleted: false
    });

    res.json({
      success: true,
      data: {
        messages: messages.reverse(), // Reverse to show oldest first
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalMessages / limit),
          totalMessages,
          hasNext: page < Math.ceil(totalMessages / limit),
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching messages'
    });
  }
});

// @route   POST /api/projects/:id/messages
// @desc    Send a message to project
// @access  Private
router.post('/:id/messages', [
  auth,
  body('content').trim().isLength({ min: 1, max: 1000 }).withMessage('Message content is required and must be less than 1000 characters')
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

    // Use the same logic as the project fetching endpoint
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
        message: 'Project not found or access denied'
      });
    }

    const { content, replyTo } = req.body;

    // Get user details
    const user = await User.findById(req.user.userId);

    const message = new Message({
      content: content.trim(),
      project: req.params.id,
      sender: req.user.userId,
      senderName: user.name,
      senderAvatar: user.avatar,
      replyTo: replyTo || null
    });

    await message.save();

    // Update project last activity
    project.lastActivity = new Date();
    await project.save();

    // Populate the message for response
    await message.populate([
      { path: 'sender', select: 'name email avatar' },
      { path: 'replyTo', select: 'content senderName' }
    ]);

    // Send notification for new message
    const notificationService = req.app.get('notificationService');
    await notificationService.notifyNewMessage(message, user, project);

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      console.log(`Emitting new-message to project-${req.params.id} from API route`);
      io.to(`project-${req.params.id}`).emit('new-message', message);
    } else {
      console.log('Socket.io not available for message emission');
    }

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: {
        message
      }
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error sending message'
    });
  }
});

// @route   PUT /api/projects/:id/messages/:messageId
// @desc    Edit a message
// @access  Private
router.put('/:id/messages/:messageId', [
  auth,
  body('content').trim().isLength({ min: 1, max: 1000 }).withMessage('Message content is required and must be less than 1000 characters')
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

    const message = await Message.findById(req.params.messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Check if user can edit this message
    if (!message.canEdit(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You can only edit your own messages'
      });
    }

    const { content } = req.body;
    message.content = content.trim();
    message.isEdited = true;
    message.editedAt = new Date();

    await message.save();

    // Populate the message for response
    await message.populate([
      { path: 'sender', select: 'name email avatar' },
      { path: 'replyTo', select: 'content senderName' }
    ]);

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(`project-${req.params.id}`).emit('message-updated', message);
    }

    res.json({
      success: true,
      message: 'Message updated successfully',
      data: {
        message
      }
    });

  } catch (error) {
    console.error('Edit message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error editing message'
    });
  }
});

// @route   DELETE /api/projects/:id/messages/:messageId
// @desc    Delete a message
// @access  Private
router.delete('/:id/messages/:messageId', auth, async (req, res) => {
  try {
    const message = await Message.findById(req.params.messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Get user role in project
    const project = await Project.findById(req.params.id);
    const userRole = project.getUserRole(req.user.userId);

    // Check if user can delete this message
    if (!message.canDelete(req.user.userId, userRole)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You cannot delete this message'
      });
    }

    message.isDeleted = true;
    message.deletedAt = new Date();
    await message.save();

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(`project-${req.params.id}`).emit('message-deleted', {
        messageId: message._id,
        projectId: req.params.id
      });
    }

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });

  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting message'
    });
  }
});

// @route   POST /api/projects/:id/messages/:messageId/reactions
// @desc    Add reaction to a message
// @access  Private
router.post('/:id/messages/:messageId/reactions', [
  auth,
  body('emoji').trim().isLength({ min: 1, max: 10 }).withMessage('Emoji is required')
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

    const message = await Message.findById(req.params.messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    const { emoji } = req.body;
    message.addReaction(req.user.userId, emoji);
    await message.save();

    // Populate the message for response
    await message.populate([
      { path: 'sender', select: 'name email avatar' },
      { path: 'reactions.user', select: 'name email avatar' },
      { path: 'replyTo', select: 'content senderName' }
    ]);

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(`project-${req.params.id}`).emit('message-reaction-updated', message);
    }

    res.json({
      success: true,
      message: 'Reaction added successfully',
      data: {
        message
      }
    });

  } catch (error) {
    console.error('Add reaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding reaction'
    });
  }
});

module.exports = router;

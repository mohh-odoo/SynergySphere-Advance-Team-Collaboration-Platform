const Notification = require('../models/Notification');
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');

class NotificationService {
  constructor(io) {
    this.io = io;
  }

  // Send notification to specific user
  async sendToUser(userId, notificationData) {
    try {
      console.log('Sending notification to user:', userId, notificationData);
      
      // Check user notification preferences
      const user = await User.findById(userId);
      if (!user) {
        console.log('User not found:', userId);
        return null;
      }

      // Check if user wants this type of notification
      if (!this.shouldSendNotification(user, notificationData.type)) {
        console.log('User notification preferences disabled for type:', notificationData.type);
        return null;
      }

      const notification = await Notification.createNotification({
        ...notificationData,
        recipient: userId
      });

      console.log('Notification created:', notification._id);

      // Populate notification data for real-time delivery
      await notification.populate([
        { path: 'sender', select: 'name email avatar' },
        { path: 'project', select: 'name color' },
        { path: 'task', select: 'title status' }
      ]);

      // Send real-time notification
      console.log('Sending real-time notification to user room:', `user-${userId}`);
      this.io.to(`user-${userId}`).emit('notification', notification);

      return notification;
    } catch (error) {
      console.error('Error sending notification to user:', error);
      return null;
    }
  }

  // Send notification to multiple users
  async sendToUsers(userIds, notificationData) {
    const notifications = [];
    for (const userId of userIds) {
      const notification = await this.sendToUser(userId, notificationData);
      if (notification) notifications.push(notification);
    }
    return notifications;
  }

  // Send notification to all project members
  async sendToProjectMembers(projectId, notificationData, excludeUserId = null) {
    try {
      const project = await Project.findById(projectId).populate('members.user', '_id');
      if (!project) return [];

      const memberIds = project.members.map(member => member.user._id.toString());
      if (excludeUserId) {
        const filteredIds = memberIds.filter(id => id !== excludeUserId.toString());
        return await this.sendToUsers(filteredIds, notificationData);
      }
      
      return await this.sendToUsers(memberIds, notificationData);
    } catch (error) {
      console.error('Error sending notification to project members:', error);
      return [];
    }
  }

  // Project-related notifications
  async notifyProjectCreated(project, creator) {
    const notificationData = {
      type: 'project_created',
      title: 'New Project Created',
      message: `You created the project "${project.name}"`,
      sender: creator._id,
      project: project._id,
      priority: 'medium'
    };

    return await this.sendToUser(creator._id, notificationData);
  }

  async notifyProjectMemberAdded(project, newMember, addedBy) {
    const notificationData = {
      type: 'project_member_added',
      title: 'Added to Project',
      message: `${addedBy.name} added you to the project "${project.name}"`,
      sender: addedBy._id,
      project: project._id,
      priority: 'medium'
    };

    return await this.sendToUser(newMember._id, notificationData);
  }

  async notifyProjectMemberRemoved(project, removedMember, removedBy) {
    const notificationData = {
      type: 'project_member_removed',
      title: 'Removed from Project',
      message: `${removedBy.name} removed you from the project "${project.name}"`,
      sender: removedBy._id,
      project: project._id,
      priority: 'high'
    };

    return await this.sendToUser(removedMember._id, notificationData);
  }

  // Task-related notifications
  async notifyTaskCreated(task, creator) {
    const notificationData = {
      type: 'task_created',
      title: 'New Task Created',
      message: `New task "${task.title}" created in project "${task.project.name}"`,
      sender: creator._id,
      project: task.project._id,
      task: task._id,
      priority: 'medium'
    };

    // Notify all project members except creator
    return await this.sendToProjectMembers(task.project._id, notificationData, creator._id);
  }

  async notifyTaskAssigned(task, assignee, assignedBy) {
    const notificationData = {
      type: 'task_assigned',
      title: 'Task Assigned',
      message: `${assignedBy.name} assigned you the task "${task.title}"`,
      sender: assignedBy._id,
      project: task.project._id,
      task: task._id,
      priority: 'high'
    };

    return await this.sendToUser(assignee._id, notificationData);
  }

  async notifyTaskCompleted(task, completedBy) {
    const notificationData = {
      type: 'task_completed',
      title: 'Task Completed',
      message: `${completedBy.name} completed the task "${task.title}"`,
      sender: completedBy._id,
      project: task.project._id,
      task: task._id,
      priority: 'medium'
    };

    // Notify all project members except the one who completed it
    return await this.sendToProjectMembers(task.project._id, notificationData, completedBy._id);
  }

  async notifyTaskUpdated(task, updatedBy, changes) {
    const notificationData = {
      type: 'task_updated',
      title: 'Task Updated',
      message: `${updatedBy.name} updated the task "${task.title}"`,
      sender: updatedBy._id,
      project: task.project._id,
      task: task._id,
      priority: 'low',
      metadata: { changes }
    };

    // Notify task assignee and watchers if different from updater
    const notifyUsers = [];
    if (task.assignee && task.assignee._id.toString() !== updatedBy._id.toString()) {
      notifyUsers.push(task.assignee._id);
    }
    if (task.watchers && task.watchers.length > 0) {
      task.watchers.forEach(watcher => {
        if (watcher._id.toString() !== updatedBy._id.toString()) {
          notifyUsers.push(watcher._id);
        }
      });
    }

    if (notifyUsers.length > 0) {
      return await this.sendToUsers(notifyUsers, notificationData);
    }
  }

  async notifyTaskDueSoon(task, assignee) {
    const notificationData = {
      type: 'task_due_soon',
      title: 'Task Due Soon',
      message: `Task "${task.title}" is due ${this.getDueDateText(task.dueDate)}`,
      project: task.project._id,
      task: task._id,
      priority: 'high'
    };

    return await this.sendToUser(assignee._id, notificationData);
  }

  async notifyTaskOverdue(task, assignee) {
    const notificationData = {
      type: 'task_overdue',
      title: 'Task Overdue',
      message: `Task "${task.title}" is overdue`,
      project: task.project._id,
      task: task._id,
      priority: 'urgent'
    };

    return await this.sendToUser(assignee._id, notificationData);
  }

  // Message-related notifications
  async notifyNewMessage(message, sender, project) {
    const notificationData = {
      type: 'message_received',
      title: 'New Message',
      message: `${sender.name} sent a message in "${project.name}"`,
      sender: sender._id,
      project: project._id,
      messageRef: message._id,
      priority: 'low'
    };

    // Notify all project members except sender
    return await this.sendToProjectMembers(project._id, notificationData, sender._id);
  }

  // Comment-related notifications
  async notifyCommentAdded(task, comment, commenter) {
    const notificationData = {
      type: 'comment_added',
      title: 'New Comment',
      message: `${commenter.name} commented on task "${task.title}"`,
      sender: commenter._id,
      project: task.project._id,
      task: task._id,
      priority: 'low'
    };

    // Notify task assignee and watchers if different from commenter
    const notifyUsers = [];
    if (task.assignee && task.assignee._id.toString() !== commenter._id.toString()) {
      notifyUsers.push(task.assignee._id);
    }
    if (task.watchers && task.watchers.length > 0) {
      task.watchers.forEach(watcher => {
        if (watcher._id.toString() !== commenter._id.toString()) {
          notifyUsers.push(watcher._id);
        }
      });
    }

    if (notifyUsers.length > 0) {
      return await this.sendToUsers(notifyUsers, notificationData);
    }
  }

  // Helper methods
  shouldSendNotification(user, notificationType) {
    const preferences = user.preferences?.notifications;
    if (!preferences) return true;

    switch (notificationType) {
      case 'task_created':
      case 'task_assigned':
      case 'task_completed':
      case 'task_updated':
      case 'task_due_soon':
      case 'task_overdue':
      case 'comment_added':
        return preferences.taskUpdates;
      case 'project_created':
      case 'project_member_added':
      case 'project_member_removed':
        return preferences.projectUpdates;
      case 'message_received':
        return preferences.push;
      default:
        return true;
    }
  }

  getDueDateText(dueDate) {
    const now = new Date();
    const due = new Date(dueDate);
    const diffInHours = Math.floor((due - now) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'in less than an hour';
    if (diffInHours < 24) return `in ${diffInHours} hours`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `in ${diffInDays} days`;
  }

  // Schedule due date reminders
  async scheduleDueDateReminders() {
    try {
      const now = new Date();
      const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);

      // Find tasks due in the next 24 hours
      const tasksDueSoon = await Task.find({
        dueDate: { $gte: now, $lte: oneDayFromNow },
        status: { $nin: ['Completed', 'Cancelled'] },
        assignee: { $exists: true }
      }).populate('assignee project');

      for (const task of tasksDueSoon) {
        const dueDate = new Date(task.dueDate);
        const isDueInOneHour = dueDate <= oneHourFromNow;
        
        if (isDueInOneHour) {
          await this.notifyTaskDueSoon(task, task.assignee);
        }
      }

      // Find overdue tasks
      const overdueTasks = await Task.find({
        dueDate: { $lt: now },
        status: { $nin: ['Completed', 'Cancelled'] },
        assignee: { $exists: true }
      }).populate('assignee project');

      for (const task of overdueTasks) {
        await this.notifyTaskOverdue(task, task.assignee);
      }
    } catch (error) {
      console.error('Error scheduling due date reminders:', error);
    }
  }
}

module.exports = NotificationService;

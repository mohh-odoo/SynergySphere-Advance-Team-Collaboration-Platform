import React, { useState } from 'react';
import api from '../utils/axiosConfig';
import { useForm } from 'react-hook-form';
import { format, isToday, isTomorrow, isPast } from 'date-fns';
import { 
  X, 
  CheckCircle2, 
  Circle, 
  Link, 
  Paperclip, 
  Calendar, 
  User, 
  Expand, 
  MoreHorizontal,
  MessageCircle,
  Plus,
  Smile
} from 'lucide-react';
import CelebrationEffect from './CelebrationEffect';

const TaskDetailPanel = ({ task, onUpdate, onClose }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    defaultValues: {
      title: task.title,
      description: task.description,
      status: task.status,
      assignee: task.assignee?._id || '',
      dueDate: task.dueDate ? format(new Date(task.dueDate), "yyyy-MM-dd'T'HH:mm") : '',
      priority: task.priority,
    }
  });

  const watchedStatus = watch('status');
  const watchedAssignee = watch('assignee');

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Completed':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      default:
        return <Circle className="w-5 h-5 text-gray-300" />;
    }
  };

  const getStatusBadge = (status) => {
    const baseClasses = "status-badge";
    switch (status) {
      case 'Open':
        return `${baseClasses} status-open`;
      case 'InProgress':
        return `${baseClasses} status-inprogress`;
      case 'Completed':
        return `${baseClasses} status-completed`;
      case 'OnHold':
        return `${baseClasses} status-onhold`;
      case 'Cancelled':
        return `${baseClasses} status-cancelled`;
      default:
        return `${baseClasses} status-open`;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'text-red-600';
      case 'High':
        return 'text-orange-500';
      case 'Medium':
        return 'text-yellow-500';
      case 'Low':
        return 'text-green-500';
      default:
        return 'text-gray-500';
    }
  };

  const formatDueDate = (dueDate) => {
    if (!dueDate) return 'No due date';
    
    const date = new Date(dueDate);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    if (isPast(date)) return 'Overdue';
    return format(date, 'MMM d, yyyy');
  };

  const getDueDateColor = (dueDate) => {
    if (!dueDate) return 'text-gray-400';
    
    const date = new Date(dueDate);
    if (isPast(date)) return 'text-red-500';
    if (isToday(date)) return 'text-orange-500';
    if (isTomorrow(date)) return 'text-yellow-500';
    return 'text-gray-500';
  };

  const getUserInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleFormSubmit = (data) => {
    onUpdate(task._id, data);
    setIsEditing(false);
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      const response = await api.post(`/api/tasks/${task._id}/comments`, { content: newComment.trim() });
      const updated = response.data.data.task;
      setNewComment('');
      setShowCommentForm(false);
      // update local task immediately
      if (onUpdate) onUpdate(task._id, {});
    } catch (e) {
      console.error('Add comment error', e);
    }
  };

  const handleStatusToggle = () => {
    const newStatus = task.status === 'Completed' ? 'Open' : 'Completed';
    onUpdate(task._id, { status: newStatus });
    
    // Show celebration if marking as completed
    if (newStatus === 'Completed') {
      setShowCelebration(true);
    }
  };

  const handleStatusChange = (newStatus) => {
    onUpdate(task._id, { status: newStatus });
    
    // Show celebration if marking as completed
    if (newStatus === 'Completed') {
      setShowCelebration(true);
    }
  };

  return (
    <>
      <CelebrationEffect 
        show={showCelebration} 
        onComplete={() => setShowCelebration(false)} 
      />
      <div className="w-96 bg-white border-l border-gray-200 flex flex-col h-full shadow-lg">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleStatusToggle}
              className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-green-50 hover:bg-green-100 text-green-700 transition-colors duration-200"
            >
              {getStatusIcon(task.status)}
              <span className="text-sm font-medium">
                {task.status === 'Completed' ? 'Mark incomplete' : 'Mark complete'}
              </span>
            </button>
          </div>
          
        
          <div className="flex items-center space-x-2">
            <button className="p-2 text-gray-400 hove
            
            t-gray-600">
              <Link className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <Paperclip className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <Calendar className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <User className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <Expand className="w-4 h-4" />
            </button>
              {/* Close Button */}
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors duration-200"
                title="Close task details"
              >
                <X className="w-5 h-5" />
              </button>
          </div>
        </div>

        {/* Status and Priority Selectors */}
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Status</label>
            <select
              value={task.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="Open">📋 Open</option>
              <option value="InProgress">🔄 In Progress</option>
              <option value="Completed">✅ Completed</option>
              <option value="OnHold">⏸️ On Hold</option>
              <option value="Cancelled">❌ Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Priority</label>
            <select
              value={task.priority || 'Medium'}
              onChange={(e) => onUpdate(task._id, { priority: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="Low">🟢 Low</option>
              <option value="Medium">🟡 Medium</option>
              <option value="High">🟠 High</option>
              <option value="Critical">🔴 Critical</option>
            </select>
          </div>
        </div>

        {/* Task Title */}
        {isEditing ? (
          <input
            {...register('title', { required: 'Title is required' })}
            className="w-full text-lg font-semibold border-none outline-none bg-transparent"
            onBlur={() => setIsEditing(false)}
            onKeyPress={(e) => e.key === 'Enter' && setIsEditing(false)}
            autoFocus
          />
        ) : (
          <h2 
            className="text-lg font-semibold text-gray-900 cursor-pointer hover:bg-gray-50 p-1 rounded"
            onClick={() => setIsEditing(true)}
          >
            {task.title}
          </h2>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50">
        {/* Assignee */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-3">Assignee</label>
          {task.assignee ? (
            <div className="flex items-center space-x-3">
              <div className="avatar bg-primary-600 shadow-md">
                {getUserInitials(task.assignee.name)}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900">{task.assignee.name}</div>
                <div className="text-xs text-gray-500">{task.assignee.email}</div>
              </div>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                Limited access member
              </span>
            </div>
          ) : (
            <div className="text-sm text-gray-500 italic">No assignee</div>
          )}
        </div>

        {/* Due Date */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-3">Due date</label>
          <div className={`flex items-center text-sm ${getDueDateColor(task.dueDate)}`}>
            <Calendar className="w-4 h-4 mr-2" />
            {formatDueDate(task.dueDate)}
          </div>
        </div>

        {/* Projects */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-3">Projects</label>
          <div className="flex flex-wrap gap-2">
            {task.project && (
              <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                <div 
                  className="w-3 h-3 rounded-full mr-2 shadow-sm"
                  style={{ backgroundColor: task.project.color }}
                />
                <span className="text-sm text-gray-700 font-medium">{task.project.name}</span>
              </div>
            )}
            <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              + Add to projects
            </button>
          </div>
        </div>

        {/* Description */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-3">Description</label>
          {task.description ? (
            <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
              {task.description}
            </div>
          ) : (
            <div className="text-sm text-gray-500 italic">No description</div>
          )}
        </div>

        {/* Subtasks */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-3">Subtasks</label>
          <button className="flex items-center text-sm text-primary-600 hover:text-primary-700 font-medium">
            <Plus className="w-4 h-4 mr-2" />
            Add subtask
          </button>
        </div>

        {/* Comments */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-700">Comments</h3>
            <div className="flex items-center space-x-2">
              <button className="text-sm text-gray-500 hover:text-gray-700 font-medium">All activity</button>
              <button className="text-sm text-gray-500 hover:text-gray-700 font-medium">↑↓ Oldest</button>
            </div>
          </div>

          <div className="space-y-4">
            {task.comments && task.comments.length > 0 ? (
              task.comments.map((comment, index) => (
                <div key={index} className="flex space-x-3">
                  <div className="avatar avatar-sm bg-primary-600">
                    {getUserInitials(comment.author.name)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-medium text-gray-900">
                        {comment.author.name}
                      </span>
                      <span className="text-xs text-gray-500">
                        {format(new Date(comment.createdAt), 'MMM d')}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">{comment.content}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-sm text-gray-500">No comments yet</div>
            )}

            {/* Add Comment */}
            {showCommentForm ? (
              <div className="flex space-x-3">
                <div className="avatar avatar-sm bg-primary-600">
                  {getUserInitials('Current User')}
                </div>
                <div className="flex-1">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    className="w-full p-2 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
                    rows={3}
                  />
                  <div className="flex items-center justify-between mt-2">
                    <button className="text-gray-400 hover:text-gray-600">
                      <Smile className="w-4 h-4" />
                    </button>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setShowCommentForm(false)}
                        className="text-sm text-gray-500 hover:text-gray-700"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleAddComment}
                        className="text-sm text-primary-600 hover:text-primary-700"
                      >
                        Comment
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowCommentForm(true)}
                className="flex items-center text-sm text-gray-500 hover:text-gray-700"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Add a comment
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="avatar avatar-sm bg-primary-600">
              {getUserInitials('Current User')}
            </div>
            <div className="avatar avatar-sm bg-gray-400">
              {getUserInitials('Other User')}
            </div>
            <button className="avatar avatar-sm bg-gray-200 text-gray-600">
              <Plus className="w-3 h-3" />
            </button>
          </div>
          <button className="text-sm text-gray-500 hover:text-gray-700">
            Leave task
          </button>
        </div>
      </div>
      </div>
    </>
  );
};

export default TaskDetailPanel;

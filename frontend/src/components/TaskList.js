import React, { useState } from 'react';
import { format, isToday, isTomorrow, isPast, isThisWeek } from 'date-fns';
import { 
  CheckCircle2, 
  Circle, 
  MessageCircle, 
  Calendar,
  User,
  MoreHorizontal,
  Clock,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useTheme } from '../contexts/ThemeContext';
import Timeline from './Timeline';
import CalendarView from './Calendar';

const TaskList = ({ tasks, view, onTaskSelect, project, onCreateTask }) => {
  const [expandedSections, setExpandedSections] = useState({
    Open: true,
    InProgress: true,
    Completed: false,
    OnHold: false,
    Cancelled: false
  });
  const { isDark } = useTheme();

  // Handle Timeline view
  if (view === 'Timeline') {
    return <Timeline tasks={tasks} project={project} onTaskSelect={onTaskSelect} />;
  }

  // Handle Calendar view
  if (view === 'Calendar') {
    return <CalendarView tasks={tasks} project={project} onTaskSelect={onTaskSelect} onCreateTask={onCreateTask} />;
  }

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Completed':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      default:
        return <Circle className="w-5 h-5 text-gray-300" />;
    }
  };

  const getStatusBadge = (status) => {
    const baseClasses = "inline-flex items-center px-3 py-1 rounded-full text-xs font-medium";
    if (isDark) {
      switch (status) {
        case 'Open':
          return `${baseClasses} bg-primary-900 text-primary-300 border border-primary-700`;
        case 'InProgress':
          return `${baseClasses} bg-warning-900 text-warning-300 border border-warning-700`;
        case 'Completed':
          return `${baseClasses} bg-success-900 text-success-300 border border-success-700`;
        case 'OnHold':
          return `${baseClasses} bg-neutral-700 text-neutral-300 border border-neutral-600`;
        case 'Cancelled':
          return `${baseClasses} bg-error-900 text-error-300 border border-error-700`;
        default:
          return `${baseClasses} bg-neutral-700 text-neutral-300 border border-neutral-600`;
      }
    } else {
      switch (status) {
        case 'Open':
          return `${baseClasses} bg-primary-50 text-primary-700 border border-primary-200`;
        case 'InProgress':
          return `${baseClasses} bg-warning-50 text-warning-700 border border-warning-200`;
        case 'Completed':
          return `${baseClasses} bg-success-50 text-success-700 border border-success-200`;
        case 'OnHold':
          return `${baseClasses} bg-neutral-100 text-neutral-700 border border-neutral-200`;
        case 'Cancelled':
          return `${baseClasses} bg-error-50 text-error-700 border border-error-200`;
        default:
          return `${baseClasses} bg-neutral-100 text-neutral-700 border border-neutral-200`;
      }
    }
  };

  const getPriorityColor = (priority) => {
    if (isDark) {
      switch (priority) {
        case 'Critical':
          return 'border-l-error-500 bg-gradient-to-r from-error-900/20 to-error-800/10 shadow-sm';
        case 'High':
          return 'border-l-warning-500 bg-gradient-to-r from-warning-900/20 to-warning-800/10 shadow-sm';
        case 'Medium':
          return 'border-l-primary-500 bg-gradient-to-r from-primary-900/20 to-primary-800/10 shadow-sm';
        case 'Low':
          return 'border-l-success-500 bg-gradient-to-r from-success-900/20 to-success-800/10 shadow-sm';
        default:
          return 'border-l-neutral-600 bg-gradient-to-r from-neutral-800/20 to-neutral-700/10 shadow-sm';
      }
    } else {
      switch (priority) {
        case 'Critical':
          return 'border-l-error-500 bg-gradient-to-r from-error-50 to-error-25 shadow-sm';
        case 'High':
          return 'border-l-warning-500 bg-gradient-to-r from-warning-50 to-warning-25 shadow-sm';
        case 'Medium':
          return 'border-l-primary-500 bg-gradient-to-r from-primary-50 to-primary-25 shadow-sm';
        case 'Low':
          return 'border-l-success-500 bg-gradient-to-r from-success-50 to-success-25 shadow-sm';
        default:
          return 'border-l-neutral-300 bg-gradient-to-r from-neutral-50 to-neutral-25 shadow-sm';
      }
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'Critical':
        return '🔴';
      case 'High':
        return '🟠';
      case 'Medium':
        return '🟡';
      case 'Low':
        return '🟢';
      default:
        return '⚪';
    }
  };

  const formatDueDate = (dueDate) => {
    if (!dueDate) return null;
    
    const date = new Date(dueDate);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    if (isPast(date)) return 'Overdue';
    if (isThisWeek(date)) return format(date, 'EEEE');
    return format(date, 'MMM d');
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

  const getProjectColor = (project) => {
    return project?.color || '#8B5CF6';
  };

  // Group tasks by status
  const statusGroups = {
    Open: tasks.filter(task => task.status === 'Open'),
    InProgress: tasks.filter(task => task.status === 'InProgress'),
    Completed: tasks.filter(task => task.status === 'Completed'),
    OnHold: tasks.filter(task => task.status === 'OnHold'),
    Cancelled: tasks.filter(task => task.status === 'Cancelled')
  };

  const TaskItem = ({ task }) => (
    <div 
      className={`task-item cursor-pointer border-l-4 ${getPriorityColor(task.priority)} hover:shadow-md transition-all duration-200 rounded-r-lg mb-2 mx-2`}
      onClick={() => onTaskSelect(task)}
    >
      <div className="flex items-center w-full p-4">
        {/* Priority Icon */}
        <div className="flex-shrink-0 mr-3">
          <span className="text-sm">{getPriorityIcon(task.priority)}</span>
        </div>

        {/* Checkbox */}
        <div className="flex-shrink-0 mr-3">
          {getStatusIcon(task.status)}
        </div>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <h3 className="text-sm font-medium text-gray-900 truncate">
                {task.title}
              </h3>
              {task.comments && task.comments.length > 0 && (
                <div className="flex items-center text-gray-400">
                  <MessageCircle className="w-4 h-4 mr-1" />
                  <span className="text-xs">{task.comments.length}</span>
                </div>
              )}
            </div>
          </div>
          
          {task.description && (
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">
              {task.description}
            </p>
          )}
        </div>

        {/* Due Date */}
        <div className="flex-shrink-0 ml-4">
          {task.dueDate ? (
            <div className={`flex items-center text-xs ${getDueDateColor(task.dueDate)}`}>
              <Calendar className="w-3 h-3 mr-1" />
              {formatDueDate(task.dueDate)}
            </div>
          ) : (
            <div className="flex items-center text-xs text-gray-400">
              <Calendar className="w-3 h-3 mr-1" />
              No due date
            </div>
          )}
        </div>

        {/* Assignee */}
        <div className="flex-shrink-0 ml-4">
          {task.assignee ? (
            <div className="avatar avatar-sm bg-primary-600">
              {getUserInitials(task.assignee.name)}
            </div>
          ) : (
            <div className="avatar avatar-sm bg-gray-200">
              <User className="w-3 h-3 text-gray-400" />
            </div>
          )}
        </div>

        {/* Project */}
        <div className="flex-shrink-0 ml-4">
          {task.project && (
            <div className="flex items-center">
              <div 
                className="w-2 h-2 rounded-full mr-2"
                style={{ backgroundColor: getProjectColor(task.project) }}
              />
              <span className="text-xs text-gray-600">{task.project.name}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex-shrink-0 ml-4">
          <button className="p-1 text-gray-400 hover:text-gray-600">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  if (view === 'Board') {
    const columns = { Open: [], InProgress: [], Completed: [], OnHold: [] };
    tasks.forEach(t => { (columns[t.status] || columns.Open).push(t); });

    const onDragEnd = async (result) => {
      const { destination, source, draggableId } = result;
      if (!destination) return;
      if (destination.droppableId === source.droppableId && destination.index === source.index) return;
      // Optimistic UI handled by parent via onTaskSelect? We'll emit custom event
      const event = new CustomEvent('task-status-change', { detail: { taskId: draggableId, newStatus: destination.droppableId } });
      window.dispatchEvent(event);
    };

    return (
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-4 gap-6">
          {Object.keys(columns).map((status) => (
            <div key={status} className={`rounded-lg border p-4 shadow-sm ${
              isDark 
                ? 'bg-neutral-900 border-neutral-800' 
                : 'bg-white border-neutral-200'
            }`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <span className={`status-badge ${getStatusBadge(status)}`}>
                    {status}
                  </span>
                  {status === 'Completed' && columns[status].length > 0 && (
                    <span className={`text-xs ${
                      isDark ? 'text-success-400' : 'text-success-600'
                    }`}>🎉</span>
                  )}
                </div>
                <span className={`text-sm font-medium px-2 py-1 rounded-full ${
                  isDark 
                    ? 'bg-neutral-800 text-neutral-300' 
                    : 'bg-neutral-100 text-neutral-600'
                }`}>
                  {columns[status].length}
                </span>
              </div>
              <Droppable droppableId={status}>
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-3 min-h-[40px]">
                    {columns[status].map((task, index) => (
                      <Draggable draggableId={task._id} index={index} key={task._id}>
                        {(dragProvided) => (
                          <div
                            ref={dragProvided.innerRef}
                            {...dragProvided.draggableProps}
                            {...dragProvided.dragHandleProps}
                            className={`rounded-lg p-3 cursor-move border-l-4 ${getPriorityColor(task.priority)} hover:shadow-md transition-all duration-200`}
                            onClick={() => onTaskSelect(task)}
                          >
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="text-sm">{getPriorityIcon(task.priority)}</span>
                              <h4 className="text-sm font-medium text-gray-900 truncate">{task.title}</h4>
                            </div>
                            {task.assignee && (
                              <div className="flex items-center">
                                <div className="avatar avatar-sm bg-primary-600">
                                  {getUserInitials(task.assignee.name)}
                                </div>
                                <span className="ml-2 text-xs text-gray-600 truncate">{task.assignee.name}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    );
  }

  return (
    <div className={`rounded-lg border ${
      isDark 
        ? 'bg-neutral-900 border-neutral-800' 
        : 'bg-white border-neutral-200'
    }`}>
      {/* Status-based sections */}
      {Object.entries(statusGroups).map(([status, statusTasks], index) => (
        <div key={status} className={index < Object.keys(statusGroups).length - 1 ? `border-b ${isDark ? 'border-neutral-800' : 'border-neutral-100'}` : ""}>
          <button
            onClick={() => toggleSection(status)}
            className={`w-full px-6 py-4 text-left flex items-center justify-between transition-all duration-200 group ${
              isDark 
                ? 'hover:bg-neutral-800' 
                : 'hover:bg-neutral-50'
            }`}
          >
            <div className="flex items-center space-x-3">
              <span className={`status-badge ${getStatusBadge(status)}`}>
                {status}
              </span>
              {status === 'Completed' && statusTasks.length > 0 && (
                <span className={`text-xs font-medium ${
                  isDark ? 'text-success-400' : 'text-success-600'
                }`}>🎉 {statusTasks.length} completed!</span>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <span className={`text-sm font-medium ${
                isDark ? 'text-neutral-400' : 'text-neutral-500'
              }`}>
                {statusTasks.length}
              </span>
              {expandedSections[status] ? (
                <ChevronDown className={`w-4 h-4 transition-colors ${
                  isDark 
                    ? 'text-neutral-400 group-hover:text-neutral-300' 
                    : 'text-neutral-400 group-hover:text-neutral-600'
                }`} />
              ) : (
                <ChevronRight className={`w-4 h-4 transition-colors ${
                  isDark 
                    ? 'text-neutral-400 group-hover:text-neutral-300' 
                    : 'text-neutral-400 group-hover:text-neutral-600'
                }`} />
              )}
            </div>
          </button>
          
          {expandedSections[status] && (
            <div>
              {statusTasks.length > 0 ? (
                statusTasks.map(task => (
                  <TaskItem key={task._id} task={task} />
                ))
              ) : (
                <div className={`px-6 py-12 text-center ${
                  isDark ? 'text-neutral-400' : 'text-neutral-500'
                }`}>
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                    isDark ? 'bg-neutral-800' : 'bg-neutral-100'
                  }`}>
                    <Clock className={`w-8 h-8 ${
                      isDark ? 'text-neutral-500' : 'text-neutral-400'
                    }`} />
                  </div>
                  <p className="text-sm font-medium">No {status.toLowerCase()} tasks</p>
                  <p className={`text-xs mt-1 ${
                    isDark ? 'text-neutral-500' : 'text-neutral-400'
                  }`}>Tasks will appear here when created</p>
                </div>
              )}
            </div>
          )}
        </div>
      ))}

      {/* Add Task Input */}
      <div className={`px-4 py-3 border-t ${
        isDark ? 'border-neutral-800' : 'border-neutral-100'
      }`}>
        <input
          type="text"
          placeholder="Add task..."
          className={`w-full text-sm bg-transparent border-none outline-none ${
            isDark ? 'text-neutral-400 placeholder-neutral-500' : 'text-neutral-500 placeholder-neutral-400'
          }`}
        />
      </div>
    </div>
  );
};

export default TaskList;

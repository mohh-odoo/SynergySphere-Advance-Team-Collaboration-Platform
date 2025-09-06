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

const TaskList = ({ tasks, view, onTaskSelect }) => {
  const [expandedSections, setExpandedSections] = useState({
    recentlyAssigned: true,
    doToday: false,
    thisWeek: false
  });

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
        return 'priority-critical';
      case 'High':
        return 'priority-high';
      case 'Medium':
        return 'priority-medium';
      case 'Low':
        return 'priority-low';
      default:
        return 'priority-medium';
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

  // Group tasks by sections
  const recentlyAssignedTasks = tasks.filter(task => 
    task.status !== 'Completed' && 
    new Date(task.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  );

  const doTodayTasks = tasks.filter(task => 
    task.dueDate && isToday(new Date(task.dueDate)) && task.status !== 'Completed'
  );

  const thisWeekTasks = tasks.filter(task => 
    task.dueDate && isThisWeek(new Date(task.dueDate)) && 
    !isToday(new Date(task.dueDate)) && task.status !== 'Completed'
  );

  const TaskItem = ({ task }) => (
    <div 
      className="task-item cursor-pointer"
      onClick={() => onTaskSelect(task)}
    >
      <div className="flex items-center w-full">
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
            <div key={status} className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900">{status}</h3>
                <span className="text-sm text-gray-500">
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
                            className="bg-gray-50 rounded-md p-3 cursor-move"
                            onClick={() => onTaskSelect(task)}
                          >
                            <h4 className="text-sm font-medium text-gray-900">{task.title}</h4>
                            {task.assignee && (
                              <div className="mt-2 flex items-center">
                                <div className="avatar avatar-sm bg-primary-600">
                                  {getUserInitials(task.assignee.name)}
                                </div>
                                <span className="ml-2 text-xs text-gray-600">{task.assignee.name}</span>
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
    <div className="bg-white rounded-lg border border-gray-200">
      {/* Recently Assigned */}
      <div className="border-b border-gray-100">
        <button
          onClick={() => toggleSection('recentlyAssigned')}
          className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
        >
          <h3 className="font-medium text-gray-900">Recently assigned</h3>
          <div className="flex items-center">
            <span className="text-sm text-gray-500 mr-2">
              {recentlyAssignedTasks.length}
            </span>
            {expandedSections.recentlyAssigned ? (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </button>
        
        {expandedSections.recentlyAssigned && (
          <div>
            {recentlyAssignedTasks.length > 0 ? (
              recentlyAssignedTasks.map(task => (
                <TaskItem key={task._id} task={task} />
              ))
            ) : (
              <div className="px-4 py-8 text-center text-gray-500">
                <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p>No recently assigned tasks</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Do Today */}
      <div className="border-b border-gray-100">
        <button
          onClick={() => toggleSection('doToday')}
          className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
        >
          <h3 className="font-medium text-gray-900">Do today</h3>
          <div className="flex items-center">
            <span className="text-sm text-gray-500 mr-2">
              {doTodayTasks.length}
            </span>
            {expandedSections.doToday ? (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </button>
        
        {expandedSections.doToday && (
          <div>
            {doTodayTasks.length > 0 ? (
              doTodayTasks.map(task => (
                <TaskItem key={task._id} task={task} />
              ))
            ) : (
              <div className="px-4 py-8 text-center text-gray-500">
                <Calendar className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p>No tasks due today</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* This Week */}
      <div>
        <button
          onClick={() => toggleSection('thisWeek')}
          className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
        >
          <h3 className="font-medium text-gray-900">This week</h3>
          <div className="flex items-center">
            <span className="text-sm text-gray-500 mr-2">
              {thisWeekTasks.length}
            </span>
            {expandedSections.thisWeek ? (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </button>
        
        {expandedSections.thisWeek && (
          <div>
            {thisWeekTasks.length > 0 ? (
              thisWeekTasks.map(task => (
                <TaskItem key={task._id} task={task} />
              ))
            ) : (
              <div className="px-4 py-8 text-center text-gray-500">
                <Calendar className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p>No tasks due this week</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Task Input */}
      <div className="px-4 py-3 border-t border-gray-100">
        <input
          type="text"
          placeholder="Add task..."
          className="w-full text-sm text-gray-500 bg-transparent border-none outline-none"
        />
      </div>
    </div>
  );
};

export default TaskList;

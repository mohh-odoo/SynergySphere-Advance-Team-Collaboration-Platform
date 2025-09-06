import React, { useState, useEffect } from 'react';
import { format, startOfWeek, endOfWeek, addWeeks, subWeeks, isSameDay, isToday, isPast, isFuture, addDays, startOfDay, endOfDay } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Clock, User, MessageCircle, Calendar as CalendarIcon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const Calendar = ({ tasks, project, onTaskSelect, onCreateTask }) => {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { isDark } = useTheme();

  // Get the start and end of the current week
  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 }); // Monday
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 1 }); // Sunday

  // Generate days of the week
  const weekDays = [];
  for (let i = 0; i < 7; i++) {
    weekDays.push(addDays(weekStart, i));
  }

  // Filter tasks by due date for the current week
  const getTasksForDate = (date) => {
    return tasks.filter(task => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      return isSameDay(taskDate, date);
    });
  };

  // Get tasks without due dates
  const getTasksWithoutDueDate = () => {
    return tasks.filter(task => !task.dueDate);
  };

  // Get tasks for the entire week
  const getWeekTasks = () => {
    const weekTasks = {};
    weekDays.forEach(day => {
      weekTasks[format(day, 'yyyy-MM-dd')] = getTasksForDate(day);
    });
    return weekTasks;
  };

  const weekTasks = getWeekTasks();

  // Navigation functions
  const goToPreviousWeek = () => {
    setCurrentWeek(subWeeks(currentWeek, 1));
  };

  const goToNextWeek = () => {
    setCurrentWeek(addWeeks(currentWeek, 1));
  };

  const goToToday = () => {
    setCurrentWeek(new Date());
    setSelectedDate(new Date());
  };

  // Get task color based on priority (matching the image design)
  const getTaskColor = (task) => {
    // Use tags for color coding if available, otherwise use priority
    if (task.tags && task.tags.length > 0) {
      if (isDark) {
        return `bg-opacity-20 border-opacity-50 text-white border`;
      } else {
        return `bg-opacity-10 border-opacity-30 text-gray-800 border`;
      }
    }

    // Priority-based colors with better contrast
    if (isDark) {
      switch (task.priority) {
        case 'Critical':
          return 'bg-red-500/20 border-red-400 text-red-100 border';
        case 'High':
          return 'bg-orange-500/20 border-orange-400 text-orange-100 border';
        case 'Medium':
          return 'bg-blue-500/20 border-blue-400 text-blue-100 border';
        case 'Low':
          return 'bg-green-500/20 border-green-400 text-green-100 border';
        default:
          return 'bg-gray-500/20 border-gray-400 text-gray-200 border';
      }
    } else {
      switch (task.priority) {
        case 'Critical':
          return 'bg-red-100 border-red-300 text-red-800 border';
        case 'High':
          return 'bg-orange-100 border-orange-300 text-orange-800 border';
        case 'Medium':
          return 'bg-blue-100 border-blue-300 text-blue-800 border';
        case 'Low':
          return 'bg-green-100 border-green-300 text-green-800 border';
        default:
          return 'bg-gray-100 border-gray-300 text-gray-800 border';
      }
    }
  };

  // Get task style with custom tag color
  const getTaskStyle = (task) => {
    if (task.tags && task.tags.length > 0) {
      const tagColor = task.tags[0].color;
      return {
        backgroundColor: isDark ? `${tagColor}20` : `${tagColor}10`,
        borderColor: isDark ? `${tagColor}50` : `${tagColor}30`,
        color: isDark ? 'white' : '#374151'
      };
    }
    return {};
  };

  // Get status color
  const getStatusColor = (status) => {
    if (isDark) {
      switch (status) {
        case 'Completed':
          return 'bg-green-600';
        case 'InProgress':
          return 'bg-blue-600';
        case 'OnHold':
          return 'bg-yellow-600';
        case 'Cancelled':
          return 'bg-red-600';
        default:
          return 'bg-gray-600';
      }
    } else {
      switch (status) {
        case 'Completed':
          return 'bg-green-500';
        case 'InProgress':
          return 'bg-blue-500';
        case 'OnHold':
          return 'bg-yellow-500';
        case 'Cancelled':
          return 'bg-red-500';
        default:
          return 'bg-gray-500';
      }
    }
  };

  // Format time from due date
  const getTaskTime = (dueDate) => {
    if (!dueDate) return null;
    return format(new Date(dueDate), 'HH:mm');
  };

  // Get user initials
  const getUserInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Check if task is overdue
  const isTaskOverdue = (task) => {
    if (!task.dueDate || task.status === 'Completed') return false;
    return isPast(new Date(task.dueDate)) && !isSameDay(new Date(task.dueDate), new Date());
  };

  return (
    <div className={`calendar-container ${isDark ? 'bg-neutral-900' : 'bg-white'} rounded-lg border ${isDark ? 'border-neutral-800' : 'border-neutral-200'} shadow-sm`}>
      {/* Calendar Header */}
      <div className={`calendar-header p-4 border-b ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}>
        <div className="flex items-center justify-between mb-4">
          {/* Add Task Button */}
          <button
            onClick={onCreateTask}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add task
          </button>

          {/* Navigation Controls */}
          <div className="flex items-center gap-4">
            <button
              onClick={goToToday}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                isDark 
                  ? 'bg-neutral-800 text-neutral-200 hover:bg-neutral-700' 
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              Today
            </button>
            
            <div className="flex items-center gap-2">
              <button
                onClick={goToPreviousWeek}
                className={`p-2 rounded-md transition-colors ${
                  isDark 
                    ? 'hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200' 
                    : 'hover:bg-neutral-100 text-neutral-500 hover:text-neutral-700'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <h2 className={`text-lg font-semibold min-w-[200px] text-center ${
                isDark ? 'text-neutral-100' : 'text-neutral-900'
              }`}>
                {format(weekStart, 'MMMM yyyy')}
              </h2>
              
              <button
                onClick={goToNextWeek}
                className={`p-2 rounded-md transition-colors ${
                  isDark 
                    ? 'hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200' 
                    : 'hover:bg-neutral-100 text-neutral-500 hover:text-neutral-700'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Week View Toggle */}
        <div className="flex items-center justify-end">
          <div className={`flex items-center gap-2 px-3 py-1 rounded-md ${
            isDark ? 'bg-primary-900 text-primary-300' : 'bg-primary-100 text-primary-700'
          }`}>
            <CalendarIcon className="w-4 h-4" />
            <span className="text-sm font-medium">Weekly view</span>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="calendar-grid">
        {/* Day Headers */}
        <div className={`grid grid-cols-7 border-b ${isDark ? 'border-neutral-800' : 'border-neutral-200'}`}>
          {weekDays.map((day, index) => {
            const isCurrentDay = isToday(day);
            const dayName = format(day, 'EEE');
            const dayNumber = format(day, 'd');
            
            return (
              <div
                key={index}
                className={`p-3 text-center border-r last:border-r-0 ${
                  isDark ? 'border-neutral-800' : 'border-neutral-200'
                }`}
              >
                <div className={`text-xs font-medium uppercase tracking-wide mb-1 ${
                  isDark ? 'text-neutral-400' : 'text-neutral-500'
                }`}>
                  {dayName}
                </div>
                <div className={`text-lg font-semibold ${
                  isCurrentDay 
                    ? 'text-primary-600' 
                    : isDark 
                      ? 'text-neutral-200' 
                      : 'text-neutral-900'
                }`}>
                  {dayNumber}
                </div>
                {/* Task count indicator */}
                {weekTasks[format(day, 'yyyy-MM-dd')]?.length > 0 && (
                  <div className={`text-xs mt-2 px-2 py-1 rounded-full font-medium ${
                    isDark 
                      ? 'bg-primary-600/20 text-primary-300 border border-primary-500/30' 
                      : 'bg-primary-100 text-primary-700 border border-primary-200'
                  }`}>
                    {weekTasks[format(day, 'yyyy-MM-dd')].length} task{weekTasks[format(day, 'yyyy-MM-dd')].length !== 1 ? 's' : ''}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Tasks Grid */}
        <div className="grid grid-cols-7 min-h-[800px]">
          {weekDays.map((day, dayIndex) => {
            const dayKey = format(day, 'yyyy-MM-dd');
            const dayTasks = weekTasks[dayKey] || [];
            const isCurrentDay = isToday(day);
            
            return (
              <div
                key={dayIndex}
                className={`p-3 border-r last:border-r-0 min-h-[800px] ${
                  isDark ? 'border-neutral-800' : 'border-neutral-200'
                } ${
                  isCurrentDay 
                    ? isDark 
                      ? 'bg-primary-900/20' 
                      : 'bg-primary-50/50' 
                    : ''
                }`}
              >
                {/* Tasks for this day */}
                <div className="space-y-3">
                  {dayTasks.map((task, taskIndex) => (
                    <div
                      key={task._id}
                      onClick={() => onTaskSelect(task)}
                      className={`task-item cursor-pointer rounded-lg border p-3 text-sm transition-all duration-200 hover:shadow-lg hover:scale-[1.02] min-h-[90px] ${getTaskColor(task)} ${
                        isTaskOverdue(task) ? 'ring-2 ring-red-500' : ''
                      }`}
                      style={getTaskStyle(task)}
                    >
                      {/* Task Title Row */}
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${getStatusColor(task.status)}`} />
                        <span className="font-medium text-sm leading-tight">{task.title}</span>
                        {task.comments && task.comments.length > 0 && (
                          <div className="flex items-center text-xs opacity-75 flex-shrink-0 ml-auto">
                            <MessageCircle className="w-3 h-3 mr-1" />
                            {task.comments.length}
                          </div>
                        )}
                      </div>
                      {/* Task Assignee Row - Below Title
                      {task.assignee && (
                        <div className="flex items-center text-xs opacity-80 mb-1">
                          <div className="avatar avatar-xs bg-primary-600 mr-2 flex-shrink-0">
                            {getUserInitials(task.assignee.name)}
                          </div>
                          <span className="truncate">{task.assignee.name}</span>
                        </div>
                      )} */}
                    </div>
                  ))}
                </div>

                {/* Add Task Button for this day */}
                <button
                  onClick={() => onCreateTask(day)}
                  className={`w-full mt-3 p-3 text-sm rounded-lg border-2 border-dashed transition-all duration-200 hover:bg-opacity-5 ${
                    isDark 
                      ? 'border-neutral-600 text-neutral-400 hover:border-neutral-500 hover:text-neutral-300 hover:bg-neutral-700' 
                      : 'border-neutral-300 text-neutral-500 hover:border-neutral-400 hover:text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  <Plus className="w-4 h-4 mx-auto" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tasks without due dates */}
      {getTasksWithoutDueDate().length > 0 && (
        <div className={`border-t ${isDark ? 'border-neutral-800' : 'border-neutral-200'} p-4`}>
          <h3 className={`text-sm font-medium mb-3 ${
            isDark ? 'text-neutral-300' : 'text-neutral-700'
          }`}>
            Tasks without due dates ({getTasksWithoutDueDate().length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {getTasksWithoutDueDate().map((task) => (
              <div
                key={task._id}
                onClick={() => onTaskSelect(task)}
                className={`task-item cursor-pointer rounded-lg border p-3 text-sm transition-all duration-200 hover:shadow-lg hover:scale-[1.02] min-h-[80px] ${getTaskColor(task)}`}
                style={getTaskStyle(task)}
              >
                {/* Task Title Row */}
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${getStatusColor(task.status)}`} />
                  <span className="font-medium text-sm leading-tight">{task.title}</span>
                  {task.comments && task.comments.length > 0 && (
                    <div className="flex items-center text-xs opacity-75 flex-shrink-0 ml-auto">
                      <MessageCircle className="w-3 h-3 mr-1" />
                      {task.comments.length}
                    </div>
                  )}
                </div>

                {/* Task Assignee Row - Below Title */}
                {task.assignee && (
                  <div className="flex items-center text-xs opacity-80">
                    <div className="avatar avatar-xs bg-primary-600 mr-2 flex-shrink-0">
                      {getUserInitials(task.assignee.name)}
                    </div>
                    <span className="truncate">{task.assignee.name}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;

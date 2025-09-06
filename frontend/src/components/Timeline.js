import React, { useState, useEffect, useRef } from 'react';
import { format, addDays, subDays, startOfWeek, endOfWeek, isSameDay, differenceInDays } from 'date-fns';

const Timeline = ({ tasks, project, onTaskSelect }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedTask, setSelectedTask] = useState(null);
  const [dateRange, setDateRange] = useState({ start: null, end: null });
  const timelineRef = useRef(null);

  // Calculate date range based on tasks
  useEffect(() => {
    if (tasks && tasks.length > 0) {
      const dates = tasks
        .filter(task => task.dueDate || task.startDate)
        .map(task => {
          const startDate = task.startDate ? new Date(task.startDate) : new Date();
          const dueDate = task.dueDate ? new Date(task.dueDate) : addDays(startDate, 7);
          return [startDate, dueDate];
        })
        .flat();

      if (dates.length > 0) {
        const minDate = new Date(Math.min(...dates));
        const maxDate = new Date(Math.max(...dates));
        
        // Add some padding
        const start = subDays(minDate, 7);
        const end = addDays(maxDate, 7);
        
        setDateRange({ start, end });
      }
    }
  }, [tasks]);

  const getTaskColor = (status) => {
    switch (status) {
      case 'Open':
        return 'bg-blue-500';
      case 'InProgress':
        return 'bg-yellow-500';
      case 'Completed':
        return 'bg-green-500';
      case 'OnHold':
        return 'bg-orange-500';
      case 'Cancelled':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };


  const getTaskBarPosition = (task) => {
    if (!dateRange.start || !task.startDate) return '0px';
    
    const taskStart = new Date(task.startDate);
    const daysFromStart = differenceInDays(taskStart, dateRange.start);
    
    return `${daysFromStart * 20 * zoomLevel}px`;
  };

  const getTaskBarWidth = (task) => {
    if (!task.startDate || !task.dueDate) return `${60 * zoomLevel}px`;
    
    const start = new Date(task.startDate);
    const end = new Date(task.dueDate);
    const days = differenceInDays(end, start) + 1;
    
    return `${Math.max(days * 20 * zoomLevel, 60 * zoomLevel)}px`;
  };

  const generateDateHeaders = () => {
    if (!dateRange.start || !dateRange.end) return [];
    
    const dates = [];
    const current = new Date(dateRange.start);
    const end = new Date(dateRange.end);
    
    while (current <= end) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return dates;
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    if (onTaskSelect) {
      onTaskSelect(task);
    }
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const zoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.25, 2));
  };

  const zoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.25, 0.5));
  };

  const resetZoom = () => {
    setZoomLevel(1);
  };

  const renderDependencyLine = (fromTask, toTask) => {
    if (!fromTask.dueDate || !toTask.startDate) return null;

    const fromEnd = getTaskBarPosition(fromTask) + getTaskBarWidth(fromTask).replace('px', '');
    const toStart = getTaskBarPosition(toTask).replace('px', '');
    
    return (
      <svg
        className="absolute top-0 left-0 w-full h-full pointer-events-none"
        style={{ zIndex: 1 }}
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon
              points="0 0, 10 3.5, 0 7"
              fill="#6B7280"
            />
          </marker>
        </defs>
        <path
          d={`M ${fromEnd} 20 Q ${(parseFloat(fromEnd) + parseFloat(toStart)) / 2} 40 ${toStart} 20`}
          stroke="#6B7280"
          strokeWidth="2"
          fill="none"
          markerEnd="url(#arrowhead)"
        />
      </svg>
    );
  };

  if (!tasks || tasks.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No tasks yet</h3>
          <p className="text-gray-500">Create tasks to see them in the timeline view.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      {/* Timeline Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h3 className="text-lg font-semibold text-gray-900">Timeline</h3>
            <span className="text-sm text-gray-500">{tasks.length} tasks</span>
          </div>
          
          {/* Timeline Controls */}
          <div className="flex items-center space-x-2">
            <button
              onClick={goToToday}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            >
              Today
            </button>
            
            <div className="flex items-center space-x-1 border border-gray-200 rounded-md">
              <button
                onClick={zoomOut}
                className="px-2 py-1 text-sm hover:bg-gray-100 rounded-l-md transition-colors"
              >
                -
              </button>
              <span className="px-2 py-1 text-sm border-x border-gray-200">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                onClick={zoomIn}
                className="px-2 py-1 text-sm hover:bg-gray-100 rounded-r-md transition-colors"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline Content */}
      <div className="overflow-x-auto">
        <div className="min-w-full">
          {/* Date Headers */}
          <div className="border-b border-gray-200">
            <div className="flex">
              <div className="w-64 p-3 bg-gray-50 border-r border-gray-200">
                <span className="text-sm font-medium text-gray-700">Tasks</span>
              </div>
              <div className="flex-1 flex">
                {generateDateHeaders().map((date, index) => (
                  <div
                    key={index}
                    className="w-20 p-2 text-center border-r border-gray-200 bg-gray-50"
                    style={{ minWidth: `${20 * zoomLevel}px` }}
                  >
                    <div className="text-xs text-gray-600">
                      {format(date, 'MMM')}
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {format(date, 'd')}
                    </div>
                    <div className="text-xs text-gray-500">
                      {format(date, 'EEE')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Task Rows */}
          <div className="max-h-96 overflow-y-auto">
            {tasks.map((task, index) => (
              <div key={task._id} className="flex border-b border-gray-100 hover:bg-gray-50">
                {/* Task Info */}
                <div className="w-64 p-3 border-r border-gray-200 flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${getTaskColor(task.status)}`}></div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {task.title}
                    </div>
                    <div className="text-xs text-gray-500">
                      {task.assignee?.name || 'Unassigned'}
                    </div>
                  </div>
                </div>

                {/* Timeline Bar */}
                <div className="flex-1 relative p-2">
                  <div className="relative h-8">
                    {task.startDate && task.dueDate && (
                      <div
                        className={`absolute top-1 h-6 rounded-md ${getTaskColor(task.status)} cursor-pointer hover:opacity-80 transition-opacity flex items-center px-2`}
                        style={{
                          left: getTaskBarPosition(task),
                          width: getTaskBarWidth(task),
                        }}
                        onClick={() => handleTaskClick(task)}
                      >
                        <span className="text-white text-xs font-medium truncate">
                          {task.title}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Task Details Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Task Details</h3>
              <button
                onClick={() => setSelectedTask(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Title</label>
                <p className="text-sm text-gray-900">{selectedTask.title}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Status</label>
                <p className="text-sm text-gray-900">{selectedTask.status}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Assignee</label>
                <p className="text-sm text-gray-900">{selectedTask.assignee?.name || 'Unassigned'}</p>
              </div>
              
              {selectedTask.startDate && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Start Date</label>
                  <p className="text-sm text-gray-900">{format(new Date(selectedTask.startDate), 'MMM dd, yyyy')}</p>
                </div>
              )}
              
              {selectedTask.dueDate && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Due Date</label>
                  <p className="text-sm text-gray-900">{format(new Date(selectedTask.dueDate), 'MMM dd, yyyy')}</p>
                </div>
              )}
              
              {selectedTask.description && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Description</label>
                  <p className="text-sm text-gray-900">{selectedTask.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Timeline;

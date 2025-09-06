import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import TaskList from '../components/TaskList';
import TaskDetailPanel from '../components/TaskDetailPanel';
import CreateTaskModal from '../components/CreateTaskModal';
import CreateProjectModal from '../components/CreateProjectModal';
import ProjectMembers from '../components/ProjectMembers';
import Communication from '../components/Communication';
import MobileMenuButton from '../components/MobileMenuButton';
import { useTheme } from '../contexts/ThemeContext';
import api from '../utils/axiosConfig';
import toast from 'react-hot-toast';

const ProjectView = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, joinProject, leaveProject } = useSocket();
  
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [view, setView] = useState('List');
  const [filter, setFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('tasks');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isDark } = useTheme();

  useEffect(() => {
    fetchProject();
    fetchProjects();
    fetchTasks();
    
    const handler = async (e) => {
      const { taskId, newStatus } = e.detail || {};
      if (!taskId || !newStatus) return;
      try {
        const response = await api.put(`/api/tasks/${taskId}`, { status: newStatus });
        const updatedTask = response.data.data.task;
        setTasks(prev => prev.map(t => t._id === taskId ? updatedTask : t));
        if (selectedTask && selectedTask._id === taskId) setSelectedTask(updatedTask);
      } catch (error) {
        console.error('Drag status update error:', error);
        toast.error('Failed to move task');
      }
    };
    window.addEventListener('task-status-change', handler);

    // Join project room for real-time updates
    if (projectId) {
      joinProject(projectId);
    }

    return () => {
      if (projectId) {
        leaveProject(projectId);
      }
      window.removeEventListener('task-status-change', handler);
    };
  }, [projectId]);

  useEffect(() => {
    if (socket) {
      socket.on('task-created', (task) => {
        setTasks(prev => [task, ...prev]);
      });

      socket.on('task-updated', (task) => {
        setTasks(prev => prev.map(t => t._id === task._id ? task : t));
        if (selectedTask && selectedTask._id === task._id) {
          setSelectedTask(task);
        }
      });

      socket.on('task-deleted', ({ taskId }) => {
        setTasks(prev => prev.filter(t => t._id !== taskId));
        if (selectedTask && selectedTask._id === taskId) {
          setSelectedTask(null);
        }
      });

      return () => {
        socket.off('task-created');
        socket.off('task-updated');
        socket.off('task-deleted');
      };
    }
  }, [socket, selectedTask]);

  const fetchProject = async () => {
    try {
      const response = await api.get(`/api/projects/${projectId}`);
      setProject(response.data.data.project);
    } catch (error) {
      console.error('Error fetching project:', error);
      toast.error('Failed to fetch project');
      navigate('/dashboard');
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await api.get('/api/projects');
      setProjects(response.data.data.projects);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await api.get(`/api/tasks/projects/${projectId}`);
      setTasks(response.data.data.tasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleTaskSelect = (task) => {
    setSelectedTask(task);
  };

  const handleCreateTask = async (taskData) => {
    try {
      const response = await api.post(`/api/tasks/projects/${projectId}`, taskData);
      setTasks([response.data.data.task, ...tasks]);
      setShowCreateTask(false);
      toast.success('Task created successfully!');
    } catch (error) {
      console.error('Error creating task:', error);
      toast.error('Failed to create task');
    }
  };

  const handleTaskUpdate = async (taskId, updates) => {
    try {
      const response = await api.put(`/api/tasks/${taskId}`, updates);
      const updatedTask = response.data.data.task;
      setTasks(prev => prev.map(t => t._id === taskId ? updatedTask : t));
      if (selectedTask && selectedTask._id === taskId) {
        setSelectedTask(updatedTask);
      }
      toast.success('Task updated successfully!');
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error('Failed to update task');
    }
  };

  const handleProjectSelect = (selectedProject) => {
    navigate(`/project/${selectedProject._id}`);
  };

  const handleProjectUpdate = (updatedProject) => {
    setProject(updatedProject);
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    if (filter === 'assigned') return task.assignee?._id === user._id;
    if (filter === 'created') return task.creator._id === user._id;
    return task.status === filter;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Project not found</h2>
          <p className="text-gray-600 mb-4">The project you're looking for doesn't exist or you don't have access to it.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-primary"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${
      isDark ? 'bg-neutral-900' : 'bg-neutral-50'
    }`}>
      <div className="flex">
        {/* Sidebar */}
        <Sidebar 
          projects={projects}
          onProjectSelect={handleProjectSelect}
          onCreateProject={() => setShowCreateProject(true)}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className={`flex items-center justify-between p-4 border-b lg:hidden ${
            isDark 
              ? 'bg-neutral-900 border-neutral-800' 
              : 'bg-white border-neutral-200'
          }`}>
            <MobileMenuButton 
              isOpen={sidebarOpen} 
              onToggle={() => setSidebarOpen(!sidebarOpen)} 
            />
            <h1 className={`text-lg font-semibold ${
              isDark ? 'text-neutral-100' : 'text-neutral-900'
            }`}>SynergySphere</h1>
            <div className="w-10" /> {/* Spacer for centering */}
          </div>
          <Header 
            user={user}
            onSearch={(query) => console.log('Search:', query)}
          />

          {/* Project Content */}
          <div className="flex-1 flex">
            {/* Left Panel - Task List */}
            <div className="flex-1 p-6">
              <div className="max-w-7xl mx-auto">
                {/* Project Header */}
                <div className="mb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div 
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: project.color }}
                      />
                      <div>
                        <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                        <p className="text-gray-600 mt-1">{project.description || 'No description'}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <button className="btn-secondary">
                        Set status
                      </button>
                      <button className="p-2 text-gray-400 hover:text-gray-600">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Main Tabs */}
                <div className="mb-6">
                  <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8">
                      {['tasks', 'members', 'communication', 'settings'].map((tab) => (
                        <button
                          key={tab}
                          onClick={() => setActiveTab(tab)}
                          className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors capitalize ${
                            activeTab === tab
                              ? 'border-primary-500 text-primary-600'
                              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </nav>
                  </div>
                </div>

                {/* Task View Tabs */}
                {activeTab === 'tasks' && (
                  <div className="mb-6">
                    <div className="border-b border-gray-200">
                      <nav className="-mb-px flex space-x-8">
                        {['List', 'Board', 'Timeline', 'Calendar'].map((tab) => (
                          <button
                            key={tab}
                            onClick={() => setView(tab)}
                            className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                              view === tab
                                ? 'border-primary-500 text-primary-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                          >
                            {tab}
                          </button>
                        ))}
                      </nav>
                    </div>
                  </div>
                )}

                {/* Content based on active tab */}
                {activeTab === 'tasks' && (
                  <>
                    {/* Add Task Button */}
                    <div className="mb-6">
                      <button
                        onClick={() => setShowCreateTask(true)}
                        className="btn-primary flex items-center gap-2"
                      >
                        <span>+</span>
                        Add task
                      </button>
                    </div>

                    {/* Filters and Controls */}
                    <div className="mb-6 flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <select
                          value={filter}
                          onChange={(e) => setFilter(e.target.value)}
                          className="input-field w-auto"
                        >
                          <option value="all">All tasks</option>
                          <option value="assigned">Assigned to me</option>
                          <option value="created">Created by me</option>
                          <option value="Open">Open</option>
                          <option value="InProgress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    </div>

                    {/* Task List */}
                    <TaskList 
                      tasks={filteredTasks}
                      view={view}
                      onTaskSelect={handleTaskSelect}
                      project={project}
                      onCreateTask={() => setShowCreateTask(true)}
                    />
                  </>
                )}

                {activeTab === 'members' && (
                  <ProjectMembers
                    project={project}
                    onProjectUpdate={handleProjectUpdate}
                    currentUser={user}
                  />
                )}

                {activeTab === 'communication' && (
                  <Communication
                    projectId={projectId}
                    project={project}
                  />
                )}

                {activeTab === 'settings' && (
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Settings</h3>
                    <p className="text-gray-500">Project settings will be available here.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Panel - Task Detail */}
            {selectedTask && (
              <TaskDetailPanel
                task={selectedTask}
                onUpdate={handleTaskUpdate}
                onClose={() => setSelectedTask(null)}
              />
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showCreateTask && (
        <CreateTaskModal
          project={project}
          onClose={() => setShowCreateTask(false)}
          onSubmit={handleCreateTask}
        />
      )}

      {showCreateProject && (
        <CreateProjectModal
          onClose={() => setShowCreateProject(false)}
          onSubmit={async (projectData) => {
            try {
              const response = await api.post('/api/projects', projectData);
              const created = response.data.data.project;
              // refresh list and navigate
              await fetchProjects();
              setShowCreateProject(false);
              toast.success('Project created successfully!');
              navigate(`/project/${created._id}`);
            } catch (error) {
              console.error('Error creating project:', error);
              toast.error('Failed to create project');
            }
          }}
        />
      )}
    </div>
  );
};

export default ProjectView;

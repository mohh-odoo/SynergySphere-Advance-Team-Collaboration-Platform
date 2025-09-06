import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import MyTasksWidget from "../components/MyTasksWidget";
import ProjectsWidget from "../components/ProjectsWidget";
import PeopleWidget from "../components/PeopleWidget";
import CustomizeSidebar from "../components/CustomizeSidebar";
import CreateProjectModal from "../components/CreateProjectModal";
import CreateTaskModal from "../components/CreateTaskModal";
import axios from "axios";
import toast from "react-hot-toast";

const Home = () => {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [showCustomizeSidebar, setShowCustomizeSidebar] = useState(false);
  const [selectedBackground, setSelectedBackground] = useState(() => {
    return localStorage.getItem("homeBackground") || "gray-50";
  });

  const { user } = useAuth();

  useEffect(() => {
    fetchProjects();
    fetchTasks();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get("/api/projects");
      setProjects(response.data.data.projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      toast.error("Failed to fetch projects");
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await axios.get("/api/tasks");
      setTasks(response.data.data.tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      toast.error("Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (projectData) => {
    try {
      const response = await axios.post("/api/projects", projectData);
      setProjects([response.data.data.project, ...projects]);
      setShowCreateProject(false);
      toast.success("Project created successfully!");
    } catch (error) {
      console.error("Error creating project:", error);
      toast.error("Failed to create project");
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      // For now, create task without specific project
      const response = await axios.post("/api/tasks", taskData);
      setTasks([response.data.data.task, ...tasks]);
      setShowCreateTask(false);
      toast.success("Task created successfully!");
    } catch (error) {
      console.error("Error creating task:", error);
      toast.error("Failed to create task");
    }
  };

  const getCurrentDate = () => {
    const now = new Date();
    const options = { weekday: "long", month: "long", day: "numeric" };
    return now.toLocaleDateString("en-US", options);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const handleBackgroundChange = (bgId, bgColor) => {
    setSelectedBackground(bgId);
    // Save to localStorage for persistence
    localStorage.setItem("homeBackground", bgId);
    // Apply the background color to the main content area
    const mainContent = document.querySelector(".main-content-area");
    if (mainContent) {
      mainContent.style.backgroundColor = bgColor;
    }
  };

  const getBackgroundClass = () => {
    const backgroundMap = {
      dark: "bg-gray-800",
      white: "bg-white",
      "gray-50": "bg-gray-50",
      "blue-50": "bg-blue-50",
      "green-50": "bg-green-50",
      "yellow-50": "bg-yellow-50",
      "pink-50": "bg-pink-50",
      "purple-50": "bg-purple-50",
      "orange-50": "bg-orange-50",
      "indigo-50": "bg-indigo-50",
      "teal-50": "bg-teal-50",
      "cyan-50": "bg-cyan-50",
      "lime-50": "bg-lime-50",
      "emerald-50": "bg-emerald-50",
      "rose-50": "bg-rose-50",
      "red-50": "bg-red-50",
    };
    return backgroundMap[selectedBackground] || "bg-gray-50";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${getBackgroundClass()}`}>
      <div className="flex">
        {/* Sidebar */}
        <Sidebar
          projects={projects}
          onProjectSelect={(project) =>
            console.log("Project selected:", project)
          }
          onCreateProject={() => setShowCreateProject(true)}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <Header
            user={user}
            onSearch={(query) => console.log("Search:", query)}
          />

          {/* Home Content */}
          <div className="flex-1 p-6 main-content-area">
            <div className="max-w-7xl mx-auto">
              {/* Page Header */}
              <div className="mb-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                      {getCurrentDate()}
                    </h1>
                    <p className="text-gray-600 mt-1">
                      {getGreeting()}, {user?.name?.split(" ")[0] || "User"}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span>My week</span>
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span>0 tasks completed</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                        />
                      </svg>
                      <span>0 collaborators</span>
                    </div>
                    <button
                      onClick={() =>
                        setShowCustomizeSidebar(!showCustomizeSidebar)
                      }
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Customize
                    </button>
                  </div>
                </div>
              </div>

              {/* Widgets Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* My Tasks Widget */}
                <div className="lg:col-span-1">
                  <MyTasksWidget
                    tasks={tasks}
                    onCreateTask={() => setShowCreateTask(true)}
                  />
                </div>

                {/* Projects Widget */}
                <div className="lg:col-span-1">
                  <ProjectsWidget
                    projects={projects}
                    onCreateProject={() => setShowCreateProject(true)}
                  />
                </div>

                {/* People Widget */}
                <div className="lg:col-span-2">
                  <PeopleWidget />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Customize Sidebar Overlay */}
        {showCustomizeSidebar && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 animate-fade-in"
              onClick={() => setShowCustomizeSidebar(false)}
            />
            {/* Sidebar */}
            <div className="fixed right-0 top-0 h-full z-50 transform transition-all duration-500 ease-out animate-slide-in-right">
              <CustomizeSidebar
                onClose={() => setShowCustomizeSidebar(false)}
                onBackgroundChange={handleBackgroundChange}
                currentBackground={selectedBackground}
              />
            </div>
          </>
        )}
      </div>

      {/* Modals */}
      {showCreateProject && (
        <CreateProjectModal
          onClose={() => setShowCreateProject(false)}
          onSubmit={handleCreateProject}
        />
      )}

      {showCreateTask && (
        <CreateTaskModal
          project={null}
          onClose={() => setShowCreateTask(false)}
          onSubmit={handleCreateTask}
        />
      )}
    </div>
  );
};

export default Home;

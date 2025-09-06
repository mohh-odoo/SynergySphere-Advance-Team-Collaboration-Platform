import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import MyTasksWidget from "../components/MyTasksWidget";
import ProjectsWidget from "../components/ProjectsWidget";
import PeopleWidget from "../components/PeopleWidget";
import AssignedTasksWidget from "../components/AssignedTasksWidget";
import StatusUpdatesWidget from "../components/StatusUpdatesWidget";
import PrivateNotepadWidget from "../components/PrivateNotepadWidget";
import DraftCommentsWidget from "../components/DraftCommentsWidget";
import FormsWidget from "../components/FormsWidget";
import LearnAsanaWidget from "../components/LearnAsanaWidget";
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
  const [customWidgets, setCustomWidgets] = useState(() => {
    const saved = localStorage.getItem("customWidgets");
    return saved ? JSON.parse(saved) : [];
  });
  const [isDragOver, setIsDragOver] = useState(false);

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

  const handleAddWidget = (widget) => {
    console.log("Adding widget:", widget);
    // Check if widget already exists
    const exists = customWidgets.some((w) => w.id === widget.id);
    if (!exists) {
      const newWidgets = [...customWidgets, widget];
      setCustomWidgets(newWidgets);
      localStorage.setItem("customWidgets", JSON.stringify(newWidgets));
      toast.success(`${widget.title} added to your home page!`);
    } else {
      toast.error(`${widget.title} is already on your home page!`);
    }
  };

  const handleRemoveWidget = (widgetId) => {
    const newWidgets = customWidgets.filter((w) => w.id !== widgetId);
    setCustomWidgets(newWidgets);
    localStorage.setItem("customWidgets", JSON.stringify(newWidgets));
    toast.success("Widget removed from your home page!");
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "copy";
    setIsDragOver(true);
    console.log("Drag over detected");
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // Only hide overlay if we're leaving the main content area
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragOver(false);
      console.log("Drag leave detected");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    console.log("Drop detected");

    try {
      const widgetData = JSON.parse(e.dataTransfer.getData("application/json"));
      console.log("Widget data:", widgetData);
      handleAddWidget(widgetData);
    } catch (error) {
      console.error("Error parsing dropped data:", error);
    }
  };

  const handleWidgetDragStart = (e, widget) => {
    e.dataTransfer.setData("application/json", JSON.stringify(widget));
    e.dataTransfer.effectAllowed = "copy";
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

  const getTextColorClass = () => {
    // Dark backgrounds need light text
    if (selectedBackground === "dark") {
      return {
        primary: "text-white",
        secondary: "text-gray-300",
        muted: "text-gray-400",
        heading: "text-white",
        subheading: "text-gray-200",
      };
    }
    // Light backgrounds use dark text
    return {
      primary: "text-gray-900",
      secondary: "text-gray-600",
      muted: "text-gray-500",
      heading: "text-gray-900",
      subheading: "text-gray-700",
    };
  };

  const getCardBackgroundClass = () => {
    // For dark backgrounds, use darker cards
    if (selectedBackground === "dark") {
      return "bg-gray-700 border-gray-600";
    }
    // For light backgrounds, use white cards
    return "bg-white border-gray-200";
  };

  const renderCustomWidget = (widget) => {
    const commonProps = {
      textColors: getTextColorClass(),
      cardBackground: getCardBackgroundClass(),
      selectedBackground,
      onRemove: () => handleRemoveWidget(widget.id),
    };

    switch (widget.id) {
      case "my-tasks":
        return (
          <MyTasksWidget
            key={widget.id}
            tasks={tasks}
            onCreateTask={() => setShowCreateTask(true)}
            {...commonProps}
          />
        );
      case "projects":
        return (
          <ProjectsWidget
            key={widget.id}
            projects={projects}
            onCreateProject={() => setShowCreateProject(true)}
            {...commonProps}
          />
        );
      case "people":
        return <PeopleWidget key={widget.id} {...commonProps} />;
      case "forms":
        return <FormsWidget key={widget.id} {...commonProps} />;
      case "assigned-tasks":
        return <AssignedTasksWidget key={widget.id} {...commonProps} />;
      case "status-updates":
        return <StatusUpdatesWidget key={widget.id} {...commonProps} />;
      case "notepad":
        return <PrivateNotepadWidget key={widget.id} {...commonProps} />;
      case "draft-comments":
        return <DraftCommentsWidget key={widget.id} {...commonProps} />;
      case "learn-asana":
        return <LearnAsanaWidget key={widget.id} {...commonProps} />;
      default:
        return null;
    }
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
          <div
            className="flex-1 p-6 main-content-area min-h-screen"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="max-w-7xl mx-auto">
              {/* Page Header */}
              <div className="mb-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h1
                      className={`text-2xl font-bold ${
                        getTextColorClass().heading
                      }`}
                    >
                      {getCurrentDate()}
                    </h1>
                    <p className={`${getTextColorClass().secondary} mt-1`}>
                      {getGreeting()}, {user?.name?.split(" ")[0] || "User"}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex items-center gap-2 text-sm ${
                        getTextColorClass().secondary
                      }`}
                    >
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
                    <div
                      className={`flex items-center gap-2 text-sm ${
                        getTextColorClass().secondary
                      }`}
                    >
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
                    <div
                      className={`flex items-center gap-2 text-sm ${
                        getTextColorClass().secondary
                      }`}
                    >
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
                      className={`px-4 py-2 text-sm font-medium ${
                        selectedBackground === "dark"
                          ? "text-gray-200 bg-gray-700 border-gray-600 hover:bg-gray-600"
                          : "text-gray-700 bg-white border-gray-300 hover:bg-gray-50"
                      } border rounded-md transition-colors`}
                    >
                      Customize
                    </button>
                  </div>
                </div>
              </div>

              {/* Drag Overlay */}
              {isDragOver && (
                <div className="fixed inset-0 bg-blue-500 bg-opacity-30 border-4 border-dashed border-blue-500 z-50 flex items-center justify-center">
                  <div className="bg-white rounded-lg p-8 shadow-2xl border-2 border-blue-500">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg
                          className="w-8 h-8 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                          />
                        </svg>
                      </div>
                      <p className="text-xl font-bold text-gray-900 mb-2">
                        Drop widget here!
                      </p>
                      <p className="text-gray-600">
                        Release to add this widget to your home page
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Widgets Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* My Tasks Widget */}
                <div
                  className="lg:col-span-1 cursor-move hover:shadow-lg transition-shadow"
                  draggable
                  onDragStart={(e) =>
                    handleWidgetDragStart(e, {
                      id: "my-tasks",
                      title: "My Tasks",
                    })
                  }
                >
                  <MyTasksWidget
                    tasks={tasks}
                    onCreateTask={() => setShowCreateTask(true)}
                    textColors={getTextColorClass()}
                    cardBackground={getCardBackgroundClass()}
                    selectedBackground={selectedBackground}
                  />
                </div>

                {/* Projects Widget */}
                <div
                  className="lg:col-span-1 cursor-move hover:shadow-lg transition-shadow"
                  draggable
                  onDragStart={(e) =>
                    handleWidgetDragStart(e, {
                      id: "projects",
                      title: "Projects",
                    })
                  }
                >
                  <ProjectsWidget
                    projects={projects}
                    onCreateProject={() => setShowCreateProject(true)}
                    textColors={getTextColorClass()}
                    cardBackground={getCardBackgroundClass()}
                    selectedBackground={selectedBackground}
                  />
                </div>

                {/* Custom Widgets */}
                {customWidgets.map((widget) => (
                  <div key={widget.id} className="lg:col-span-1">
                    {renderCustomWidget(widget)}
                  </div>
                ))}

                {/* People Widget */}
                <div
                  className="lg:col-span-2 cursor-move hover:shadow-lg transition-shadow"
                  draggable
                  onDragStart={(e) =>
                    handleWidgetDragStart(e, { id: "people", title: "People" })
                  }
                >
                  <PeopleWidget
                    textColors={getTextColorClass()}
                    cardBackground={getCardBackgroundClass()}
                    selectedBackground={selectedBackground}
                  />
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
                onAddWidget={handleAddWidget}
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

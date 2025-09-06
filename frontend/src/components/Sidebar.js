import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  CheckSquare,
  Inbox,
  BarChart3,
  Briefcase,
  Target,
  Plus,
  ChevronDown,
  ChevronRight,
  Star,
  X,
  FolderOpen,
  TrendingUp,
  Users,
} from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import ThemeToggle from "./ThemeToggle";
import ColorSchemeSelector from "./ColorSchemeSelector";

const Sidebar = ({
  projects,
  onProjectSelect,
  onCreateProject,
  isOpen = true,
  onClose,
}) => {
  const [expandedSections, setExpandedSections] = useState({
    insights: true,
    projects: true,
  });
  const navigate = useNavigate();
  const location = useLocation();
  const sidebarRef = useRef(null);
  const { isDark } = useTheme();

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const sidebarItems = [
    { id: "home", label: "Home", icon: Home, path: "/home" },
    { id: "tasks", label: "My Tasks", icon: CheckSquare, path: "/dashboard" },
    { id: "inbox", label: "Inbox", icon: Inbox, path: "/inbox" },
  ];

  const insightsItems = [
    { id: "analytics", label: "Analytics", icon: TrendingUp },
    { id: "reports", label: "Reports", icon: BarChart3 },
    { id: "goals", label: "Goals", icon: Target },
    { id: "team", label: "Team", icon: Users },
  ];

  const handleItemClick = (item) => {
    if (item.path) {
      navigate(item.path);
    }
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  // Click outside to close sidebar
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target) &&
        isOpen &&
        onClose
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Close sidebar on escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape" && isOpen && onClose) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && onClose && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" />
      )}

      {/* Sidebar */}
      <div
        ref={sidebarRef}
        className={`fixed lg:sticky top-0 left-0 z-50 w-72 flex flex-col h-screen shadow-2xl transform transition-transform duration-300 ease-in-out ${
          isDark
            ? "bg-neutral-900 border-r border-neutral-800"
            : "bg-white border-r border-neutral-200"
        } ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        {/* Header with Close Button */}
        <div
          className={`flex items-center justify-between p-4 border-b ${
            isDark ? "border-neutral-800" : "border-neutral-200"
          }`}
        >
          <div className="flex items-center space-x-3">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                isDark
                  ? "bg-gradient-to-r from-primary-600 to-secondary-600"
                  : "bg-gradient-to-r from-primary-500 to-secondary-500"
              }`}
            >
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <h2
              className={`text-lg font-semibold ${
                isDark ? "text-neutral-100" : "text-neutral-900"
              }`}
            >
              SynergySphere
            </h2>
          </div>
          <div className="flex items-center space-x-2">
            <ColorSchemeSelector />
            <ThemeToggle />
            {onClose && (
              <button
                onClick={onClose}
                className={`p-2 rounded-lg transition-colors duration-200 lg:hidden ${
                  isDark
                    ? "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800"
                    : "text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Create Button */}
        <div className="p-4">
          <button
            onClick={onCreateProject}
            className={`w-full font-medium py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105 ${
              isDark
                ? "bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white"
                : "bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white"
            }`}
          >
            <Plus className="w-5 h-5" />
            Create Project
          </button>
        </div>
        {/* Main Navigation */}
        <nav className="flex-1 px-4 py-4 overflow-y-auto">
          <div className="space-y-2">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={`w-full text-left flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                    active
                      ? isDark
                        ? "bg-gradient-to-r from-primary-600 to-secondary-600 text-white shadow-lg"
                        : "bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-lg"
                      : isDark
                      ? "text-neutral-300 hover:bg-neutral-800 hover:text-neutral-100 hover:shadow-md"
                      : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 hover:shadow-md"
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Insights Section */}
          <div className="mt-8">
            <button
              onClick={() => toggleSection("insights")}
              className={`flex items-center justify-between w-full px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                isDark
                  ? "text-neutral-300 hover:text-neutral-100 hover:bg-neutral-800"
                  : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100"
              }`}
            >
              <span className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-3" />
                Insights
              </span>
              <div className="flex items-center gap-2">
                {expandedSections.insights ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </div>
            </button>

            {expandedSections.insights && (
              <div className="mt-2 ml-4 space-y-1">
                {insightsItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      className={`w-full text-left flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                        isDark
                          ? "text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200"
                          : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700"
                      }`}
                    >
                      <Icon className="w-4 h-4 mr-3" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Projects Section */}
          <div className="mt-6">
            <button
              onClick={() => toggleSection("projects")}
              className={`flex items-center justify-between w-full px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                isDark
                  ? "text-neutral-300 hover:text-neutral-100 hover:bg-neutral-800"
                  : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100"
              }`}
            >
              <span className="flex items-center">
                <FolderOpen className="w-5 h-5 mr-3" />
                Projects
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    isDark
                      ? "bg-neutral-700 text-neutral-300"
                      : "bg-neutral-200 text-neutral-600"
                  }`}
                >
                  {projects.length}
                </span>
                {expandedSections.projects ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </div>
            </button>

            {expandedSections.projects && (
              <div className="mt-2 ml-4 space-y-1">
                {projects.map((project) => {
                  const isProjectActive = location.pathname.includes(
                    `/project/${project._id}`
                  );
                  return (
                    <button
                      key={project._id}
                      onClick={() => onProjectSelect(project)}
                      className={`w-full text-left flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                        isProjectActive
                          ? isDark
                            ? "bg-gradient-to-r from-primary-600 to-secondary-600 text-white shadow-lg"
                            : "bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-lg"
                          : isDark
                          ? "text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200"
                          : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700"
                      }`}
                    >
                      <div
                        className="w-3 h-3 rounded-full mr-3 flex-shrink-0 shadow-sm"
                        style={{ backgroundColor: project.color || "#3b82f6" }}
                      />
                      <span className="truncate flex-1">{project.name}</span>
                      {project.isFavorite && (
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      )}
                    </button>
                  );
                })}

                {projects.length === 0 && (
                  <div
                    className={`px-4 py-3 text-sm text-center italic ${
                      isDark ? "text-neutral-500" : "text-neutral-400"
                    }`}
                  >
                    No projects yet
                  </div>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>
    </>
  );
};

export default Sidebar;

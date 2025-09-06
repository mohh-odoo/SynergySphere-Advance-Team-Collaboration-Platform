import React, { useState } from "react";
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
} from "lucide-react";

const Sidebar = ({ projects, onProjectSelect, onCreateProject }) => {
  const [expandedSections, setExpandedSections] = useState({
    insights: true,
    projects: true,
  });
  const navigate = useNavigate();
  const location = useLocation();

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const sidebarItems = [
    { id: "home", label: "Home", icon: Home, path: "/dashboard" },
    { id: "tasks", label: "My tasks", icon: CheckSquare, path: "/dashboard" },
    { id: "inbox", label: "Inbox", icon: Inbox, path: "/inbox" },
  ];

  const insightsItems = [
    { id: "reporting", label: "Reporting", icon: BarChart3 },
    { id: "portfolios", label: "Portfolios", icon: Briefcase },
    { id: "goals", label: "Goals", icon: Target },
  ];

  const handleItemClick = (item) => {
    if (item.path) {
      navigate(item.path);
    }
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="w-64 bg-gray-800 text-white flex flex-col h-screen sticky top-0">
      {/* Create Button (restore original position at the very top) */}
      <div className="p-4">
        <button
          onClick={onCreateProject}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Create
        </button>
      </div>
      {/* Main Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto dark-scrollbar">
        <div className="space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item)}
                className={`sidebar-item w-full text-left flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                  active
                    ? "bg-gray-700 text-white"
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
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
            className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
          >
            <span>Insights</span>
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              {expandedSections.insights ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </div>
          </button>

          {expandedSections.insights && (
            <div className="mt-1 space-y-1">
              {insightsItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className="sidebar-item w-full text-left flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 text-gray-300 hover:bg-gray-700 hover:text-white"
                  >
                    <Icon className="w-5 h-5 mr-3" />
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
            className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
          >
            <span>Projects</span>
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              {expandedSections.projects ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </div>
          </button>

          {expandedSections.projects && (
            <div className="mt-1 space-y-1">
              {projects.map((project) => {
                const isProjectActive = location.pathname.includes(
                  `/project/${project._id}`
                );
                return (
                  <button
                    key={project._id}
                    onClick={() => onProjectSelect(project)}
                    className={`sidebar-item w-full text-left flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                      isProjectActive
                        ? "bg-purple-600 text-white"
                        : "text-gray-300 hover:bg-gray-700 hover:text-white"
                    }`}
                  >
                    <div className="w-3 h-3 rounded mr-3 flex-shrink-0 bg-purple-500" />
                    <span className="truncate">{project.name}</span>
                    {project.isFavorite && (
                      <Star className="w-4 h-4 ml-auto text-yellow-400 fill-current" />
                    )}
                  </button>
                );
              })}

              {projects.length === 0 && (
                <div className="px-3 py-2 text-sm text-gray-400">
                  No projects yet
                </div>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* Upgrade Button */}
      <div className="p-4 border-t border-gray-700">
        <button className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-medium py-2 px-4 rounded-md transition-all duration-200">
          Upgrade
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

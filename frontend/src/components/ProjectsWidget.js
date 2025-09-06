import React from "react";
import { Plus, MoreVertical, ChevronDown } from "lucide-react";

const ProjectsWidget = ({
  projects,
  onCreateProject,
  onProjectClick,
  textColors,
  cardBackground,
  selectedBackground,
  onRemove,
}) => {
  return (
    <div
      className={`${cardBackground} rounded-lg shadow-sm border p-6 relative`}
    >
      {/* Remove button for custom widgets */}
      {onRemove && (
        <button
          onClick={onRemove}
          className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 transition-colors"
          title="Remove widget"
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
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className={`text-lg font-semibold ${textColors.heading}`}>
            Projects
          </h3>
          <div className="flex items-center gap-1">
            <span className={`text-sm ${textColors.muted}`}>Recents</span>
            <ChevronDown className={`w-4 h-4 ${textColors.muted}`} />
          </div>
        </div>
        <button
          className={`p-1 ${textColors.muted} hover:${textColors.secondary}`}
        >
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Create Project Button */}
      <button
        onClick={onCreateProject}
        className={`w-full flex items-center justify-center gap-2 py-3 px-4 border-2 border-dashed rounded-md transition-colors mb-4 ${
          selectedBackground === "dark"
            ? "border-gray-600 text-gray-400 hover:border-gray-500 hover:text-gray-300"
            : "border-gray-300 text-gray-500 hover:border-gray-400 hover:text-gray-600"
        }`}
      >
        <Plus className="w-5 h-5" />
        Create project
      </button>

      {/* Project List */}
      <div className="space-y-3">
        {projects.slice(0, 3).map((project) => (
          <button
            key={project._id}
            onClick={() => onProjectClick && onProjectClick(project)}
            className={`w-full flex items-center gap-3 p-3 rounded-md transition-colors text-left ${
              selectedBackground === "dark"
                ? "hover:bg-gray-600"
                : "hover:bg-gray-50"
            }`}
          >
            <div className="w-8 h-8 bg-purple-600 rounded flex items-center justify-center">
              <div className="w-4 h-4 bg-white rounded-sm"></div>
            </div>
            <div className="flex-1 min-w-0">
              <p
                className={`text-sm font-medium ${textColors.primary} truncate`}
              >
                {project.name}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProjectsWidget;

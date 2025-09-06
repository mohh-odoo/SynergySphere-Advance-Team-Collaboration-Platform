import React from "react";
import { Plus, MoreVertical, ChevronDown } from "lucide-react";

const ProjectsWidget = ({ projects, onCreateProject }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-900">Projects</h3>
          <div className="flex items-center gap-1">
            <span className="text-sm text-gray-500">Recents</span>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </div>
        </div>
        <button className="p-1 text-gray-400 hover:text-gray-600">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Create Project Button */}
      <button
        onClick={onCreateProject}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-colors mb-4"
      >
        <Plus className="w-5 h-5" />
        Create project
      </button>

      {/* Project List */}
      <div className="space-y-3">
        {projects.slice(0, 3).map((project) => (
          <div
            key={project._id}
            className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-md transition-colors"
          >
            <div className="w-8 h-8 bg-purple-600 rounded flex items-center justify-center">
              <div className="w-4 h-4 bg-white rounded-sm"></div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {project.name}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProjectsWidget;

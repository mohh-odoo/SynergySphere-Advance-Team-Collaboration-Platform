import React, { useState } from "react";
import { CheckSquare, Plus, Calendar, MoreVertical, Lock } from "lucide-react";

const MyTasksWidget = ({
  tasks,
  onCreateTask,
  textColors,
  cardBackground,
  selectedBackground,
  onRemove,
}) => {
  const [activeTab, setActiveTab] = useState("upcoming");

  const tabs = [
    { id: "upcoming", label: "Upcoming" },
    { id: "overdue", label: "Overdue" },
    { id: "completed", label: "Completed" },
  ];

  const filteredTasks = tasks.filter((task) => {
    if (activeTab === "upcoming")
      return task.status === "Open" || task.status === "InProgress";
    if (activeTab === "overdue") return task.status === "Overdue";
    if (activeTab === "completed") return task.status === "Completed";
    return true;
  });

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
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
            he
          </div>
          <div className="flex items-center gap-2">
            <h3 className={`text-lg font-semibold ${textColors.heading}`}>
              My tasks
            </h3>
            <Lock className={`w-4 h-4 ${textColors.muted}`} />
          </div>
        </div>
        <button
          className={`p-1 ${textColors.muted} hover:${textColors.secondary}`}
        >
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs */}
      <div
        className={`flex border-b ${
          selectedBackground === "dark" ? "border-gray-600" : "border-gray-200"
        } mb-4`}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-purple-600 text-purple-600"
                : `border-transparent ${textColors.muted} hover:${textColors.secondary}`
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Create Task Button */}
      <button
        onClick={onCreateTask}
        className="w-full flex items-center justify-center gap-2 py-2 px-4 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-colors mb-4"
      >
        <Plus className="w-4 h-4" />
        Create task
      </button>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.slice(0, 6).map((task) => (
          <div
            key={task._id}
            className={`flex items-center gap-3 p-2 ${
              selectedBackground === "dark"
                ? "hover:bg-gray-600"
                : "hover:bg-gray-50"
            } rounded-md transition-colors`}
          >
            <CheckSquare className={`w-4 h-4 ${textColors.muted}`} />
            <div className="flex-1 min-w-0">
              <p className={`text-sm ${textColors.primary} truncate`}>
                {task.title}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                Backe...
              </span>
              <Calendar className={`w-4 h-4 ${textColors.muted}`} />
            </div>
          </div>
        ))}
      </div>

      {filteredTasks.length > 6 && (
        <button className="text-sm text-purple-600 hover:text-purple-700 mt-3">
          Show more
        </button>
      )}
    </div>
  );
};

export default MyTasksWidget;

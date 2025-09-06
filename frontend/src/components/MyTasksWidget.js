import React, { useState } from "react";
import { CheckSquare, Plus, Calendar, MoreVertical, Lock } from "lucide-react";

const MyTasksWidget = ({ tasks, onCreateTask }) => {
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
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
            he
          </div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-gray-900">My tasks</h3>
            <Lock className="w-4 h-4 text-gray-400" />
          </div>
        </div>
        <button className="p-1 text-gray-400 hover:text-gray-600">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-purple-600 text-purple-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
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
            className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-md transition-colors"
          >
            <CheckSquare className="w-4 h-4 text-gray-400" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900 truncate">{task.title}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                Backe...
              </span>
              <Calendar className="w-4 h-4 text-gray-400" />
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

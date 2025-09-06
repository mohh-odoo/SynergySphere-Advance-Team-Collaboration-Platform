import React, { useState, useEffect } from "react";
import { CheckSquare, User, Calendar, X, Loader2 } from "lucide-react";
import api from "../utils/axiosConfig";
import toast from "react-hot-toast";

const AssignedTasksWidget = ({
  textColors,
  cardBackground,
  selectedBackground,
  onRemove,
}) => {
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssignedTasks();
  }, []);

  const fetchAssignedTasks = async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/tasks/assigned-by-me?limit=5");
      setAssignedTasks(response.data.data.tasks);
    } catch (error) {
      console.error("Error fetching assigned tasks:", error);
      toast.error("Failed to fetch assigned tasks");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-800";
      case "In Progress":
        return "bg-blue-100 text-blue-800";
      case "Open":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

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
          <X className="w-4 h-4" />
        </button>
      )}
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CheckSquare className={`w-5 h-5 ${textColors.primary}`} />
          <h3 className={`text-lg font-semibold ${textColors.heading}`}>
            Tasks I've assigned
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-sm ${textColors.muted}`}>
            {assignedTasks.length} tasks
          </span>
          {onRemove && (
            <button
              onClick={onRemove}
              className={`p-1 ${textColors.muted} hover:text-red-500 transition-colors`}
              title="Remove widget"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : assignedTasks.length > 0 ? (
          assignedTasks.map((task) => (
            <div
              key={task._id}
              className={`p-3 rounded-md border transition-colors ${
                selectedBackground === "dark"
                  ? "bg-gray-600 border-gray-500 hover:bg-gray-500"
                  : "bg-gray-50 border-gray-200 hover:bg-gray-100"
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <h4
                  className={`text-sm font-medium ${textColors.primary} flex-1`}
                >
                  {task.title}
                </h4>
                <span
                  className={`px-2 py-1 text-xs rounded-full ${getStatusColor(
                    task.status
                  )}`}
                >
                  {task.status}
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1">
                  <User className={`w-3 h-3 ${textColors.muted}`} />
                  <span className={textColors.muted}>
                    {task.assignee ? task.assignee.name : "Unassigned"}
                  </span>
                </div>
                {task.dueDate && (
                  <div className="flex items-center gap-1">
                    <Calendar className={`w-3 h-3 ${textColors.muted}`} />
                    <span className={textColors.muted}>
                      {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className={`text-center py-8 ${textColors.muted}`}>
            <CheckSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No assigned tasks yet.</p>
          </div>
        )}
      </div>

      {/* View All Button */}
      <button
        className={`w-full mt-4 py-2 text-sm font-medium rounded-md transition-colors ${
          selectedBackground === "dark"
            ? "text-gray-300 hover:text-white hover:bg-gray-600"
            : "text-gray-600 hover:text-gray-800 hover:bg-gray-100"
        }`}
      >
        View all assigned tasks
      </button>
    </div>
  );
};

export default AssignedTasksWidget;

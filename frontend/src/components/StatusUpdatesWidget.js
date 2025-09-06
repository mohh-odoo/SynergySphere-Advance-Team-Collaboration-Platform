import React, { useState, useEffect } from "react";
import { TrendingUp, Clock, CheckCircle, X, Loader2 } from "lucide-react";
import api from "../utils/axiosConfig";
import toast from "react-hot-toast";

const StatusUpdatesWidget = ({
  textColors,
  cardBackground,
  selectedBackground,
  onRemove,
}) => {
  const [statusUpdates, setStatusUpdates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatusUpdates();
  }, []);

  const fetchStatusUpdates = async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/tasks/status-updates");
      setStatusUpdates(response.data.data.statusUpdates);
    } catch (error) {
      console.error("Error fetching status updates:", error);
      toast.error("Failed to fetch status updates");
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Completed":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "On Track":
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case "Behind Schedule":
        return <Clock className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className={`${cardBackground} rounded-lg shadow-sm border p-6`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className={`w-5 h-5 ${textColors.primary}`} />
          <h3 className={`text-lg font-semibold ${textColors.heading}`}>
            Status updates
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-sm ${textColors.muted}`}>
            {statusUpdates.length} projects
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

      {/* Status List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : statusUpdates.length > 0 ? (
          statusUpdates.map((update) => (
            <div
              key={update.project._id}
              className={`p-3 rounded-md border transition-colors ${
                selectedBackground === "dark"
                  ? "bg-gray-600 border-gray-500 hover:bg-gray-500"
                  : "bg-gray-50 border-gray-200 hover:bg-gray-100"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getStatusIcon(update.status)}
                  <h4 className={`text-sm font-medium ${textColors.primary}`}>
                    {update.project.name}
                  </h4>
                </div>
                <span className={`text-xs ${textColors.muted}`}>
                  {update.lastActivity
                    ? new Date(update.lastActivity).toLocaleDateString()
                    : "No activity"}
                </span>
              </div>

              <div className="mb-2">
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs ${textColors.muted}`}>
                    Progress
                  </span>
                  <span className={`text-xs font-medium ${textColors.primary}`}>
                    {update.progress}%
                  </span>
                </div>
                <div
                  className={`w-full h-2 bg-gray-200 rounded-full ${
                    selectedBackground === "dark"
                      ? "bg-gray-700"
                      : "bg-gray-200"
                  }`}
                >
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      update.status === "Completed"
                        ? "bg-green-500"
                        : update.status === "On Track"
                        ? "bg-blue-500"
                        : "bg-red-500"
                    }`}
                    style={{ width: `${update.progress}%` }}
                  ></div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    update.status === "Completed"
                      ? "bg-green-100 text-green-800"
                      : update.status === "On Track"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {update.status}
                </span>
                <span className={`text-xs ${textColors.muted}`}>
                  {update.totalTasks} tasks
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className={`text-center py-8 ${textColors.muted}`}>
            <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No projects found.</p>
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
        View all status updates
      </button>
    </div>
  );
};

export default StatusUpdatesWidget;

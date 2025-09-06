import React, { useState, useEffect } from "react";
import { MoreVertical, ChevronDown, Loader2, Users } from "lucide-react";
import api from "../utils/axiosConfig";
import toast from "react-hot-toast";

const PeopleWidget = ({
  textColors,
  cardBackground,
  selectedBackground,
  onRemove,
}) => {
  const [collaborators, setCollaborators] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCollaborators();
  }, []);

  const fetchCollaborators = async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/users/collaborators");
      setCollaborators(response.data.data.collaborators);
    } catch (error) {
      console.error("Error fetching collaborators:", error);
      toast.error("Failed to fetch collaborators");
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getAvatarColor = (name) => {
    const colors = [
      "bg-blue-500",
      "bg-green-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-indigo-500",
      "bg-yellow-500",
      "bg-red-500",
      "bg-teal-500",
    ];
    const index = name ? name.charCodeAt(0) % colors.length : 0;
    return colors[index];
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
            People
          </h3>
          <div className="flex items-center gap-1">
            <span className={`text-sm ${textColors.muted}`}>
              Frequent collaborators
            </span>
            <ChevronDown className={`w-4 h-4 ${textColors.muted}`} />
          </div>
        </div>
        <button
          className={`p-1 ${textColors.muted} hover:${textColors.secondary}`}
        >
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Collaborators List */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : collaborators.length > 0 ? (
          collaborators.map((person) => (
            <div
              key={person._id}
              className={`flex items-center gap-3 p-2 ${
                selectedBackground === "dark"
                  ? "hover:bg-gray-600"
                  : "hover:bg-gray-50"
              } rounded-md transition-colors`}
            >
              <div
                className={`w-8 h-8 ${getAvatarColor(
                  person.name
                )} rounded-full flex items-center justify-center text-white text-sm font-medium`}
              >
                {getInitials(person.name)}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${textColors.primary} truncate`}>
                  {person.name || person.email}
                </p>
                {person.collaborationScore > 0 && (
                  <p className={`text-xs ${textColors.muted}`}>
                    {person.collaborationScore} collaborations
                  </p>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className={`text-center py-8 ${textColors.muted}`}>
            <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No collaborators found.</p>
            <p className="text-xs mt-1">
              Start collaborating on projects to see team members here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PeopleWidget;

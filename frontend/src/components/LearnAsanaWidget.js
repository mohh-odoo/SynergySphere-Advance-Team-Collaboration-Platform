import React from "react";
import { BookOpen, X, Play, Star, Users } from "lucide-react";

const LearnAsanaWidget = ({
  textColors,
  cardBackground,
  selectedBackground,
  onRemove,
}) => {
  const tutorials = [
    {
      id: 1,
      title: "Getting Started",
      description: "Learn the basics",
      icon: Play,
      color: "bg-blue-500",
    },
    {
      id: 2,
      title: "Team Collaboration",
      description: "Work together",
      icon: Users,
      color: "bg-green-500",
    },
    {
      id: 3,
      title: "Advanced Features",
      description: "Master Asana",
      icon: Star,
      color: "bg-purple-500",
    },
  ];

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
          <BookOpen className={`w-5 h-5 ${textColors.primary}`} />
          <h3 className={`text-lg font-semibold ${textColors.heading}`}>
            Learn Asana
          </h3>
        </div>
        <button
          className={`px-3 py-1 text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors`}
        >
          + Add
        </button>
      </div>

      {/* Tutorial Cards */}
      <div className="grid grid-cols-1 gap-3">
        {tutorials.map((tutorial) => {
          const Icon = tutorial.icon;
          return (
            <div
              key={tutorial.id}
              className={`p-3 rounded-lg border ${
                selectedBackground === "dark"
                  ? "bg-gray-600 border-gray-500 hover:bg-gray-500"
                  : "bg-gray-50 border-gray-200 hover:bg-gray-100"
              } transition-colors cursor-pointer`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 ${tutorial.color} rounded-lg flex items-center justify-center`}
                >
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-medium ${textColors.primary} truncate`}
                  >
                    {tutorial.title}
                  </p>
                  <p className={`text-xs ${textColors.muted} truncate`}>
                    {tutorial.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LearnAsanaWidget;

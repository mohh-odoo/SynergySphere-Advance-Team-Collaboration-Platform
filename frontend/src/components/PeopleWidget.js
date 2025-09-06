import React from "react";
import { MoreVertical, ChevronDown } from "lucide-react";

const PeopleWidget = ({ collaborators = [] }) => {
  // Mock data for demonstration
  const mockCollaborators = [
    { id: 1, name: "Sanjayraj", initials: "Sa", color: "bg-blue-500" },
    {
      id: 2,
      name: "parbat@gatetouch.com",
      initials: "pa",
      color: "bg-blue-600",
    },
    {
      id: 3,
      name: "parth@gatetouch.com",
      initials: "pa",
      color: "bg-yellow-500",
    },
  ];

  const displayCollaborators =
    collaborators.length > 0 ? collaborators : mockCollaborators;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-900">People</h3>
          <div className="flex items-center gap-1">
            <span className="text-sm text-gray-500">
              Frequent collaborators
            </span>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </div>
        </div>
        <button className="p-1 text-gray-400 hover:text-gray-600">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Collaborators List */}
      <div className="space-y-3">
        {displayCollaborators.map((person) => (
          <div
            key={person.id}
            className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-md transition-colors"
          >
            <div
              className={`w-8 h-8 ${person.color} rounded-full flex items-center justify-center text-white text-sm font-medium`}
            >
              {person.initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900 truncate">{person.name}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PeopleWidget;

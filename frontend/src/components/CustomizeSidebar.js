import React, { useState, useEffect } from "react";
import {
  ChevronRight,
  Lightbulb,
  FileText,
  MessageSquare,
  X,
} from "lucide-react";

const CustomizeSidebar = ({
  onClose,
  onBackgroundChange,
  currentBackground = "gray-50",
  onAddWidget,
}) => {
  const [selectedBackground, setSelectedBackground] =
    useState(currentBackground);

  useEffect(() => {
    setSelectedBackground(currentBackground);
  }, [currentBackground]);

  const backgroundColors = [
    { id: "dark", color: "#1f2937", name: "Dark Gray" },
    { id: "white", color: "#ffffff", name: "White" },
    { id: "gray-50", color: "#f9fafb", name: "Light Gray" },
    { id: "blue-50", color: "#eff6ff", name: "Light Blue" },
    { id: "green-50", color: "#f0fdf4", name: "Light Green" },
    { id: "yellow-50", color: "#fefce8", name: "Light Yellow" },
    { id: "pink-50", color: "#fdf2f8", name: "Light Pink" },
    { id: "purple-50", color: "#faf5ff", name: "Light Purple" },
    { id: "orange-50", color: "#fff7ed", name: "Light Orange" },
    { id: "indigo-50", color: "#eef2ff", name: "Light Indigo" },
    { id: "teal-50", color: "#f0fdfa", name: "Light Teal" },
    { id: "cyan-50", color: "#ecfeff", name: "Light Cyan" },
    { id: "lime-50", color: "#f7fee7", name: "Light Lime" },
    { id: "emerald-50", color: "#ecfdf5", name: "Light Emerald" },
    { id: "rose-50", color: "#fff1f2", name: "Light Rose" },
    { id: "red-50", color: "#fef2f2", name: "Light Red" },
  ];

  const availableWidgets = [
    {
      id: "my-tasks",
      title: "My Tasks",
      icon: Lightbulb,
      description: "View and manage your assigned tasks",
    },
    {
      id: "projects",
      title: "Projects",
      icon: Lightbulb,
      description: "View and manage your projects",
    },
    {
      id: "people",
      title: "People",
      icon: Lightbulb,
      description: "View your frequent collaborators",
    },
    {
      id: "forms",
      title: "Forms",
      icon: FileText,
      description: "Create and manage forms",
    },
    {
      id: "assigned-tasks",
      title: "Tasks I've assigned",
      icon: Lightbulb,
      description: "View tasks you have assigned to others",
    },
    {
      id: "status-updates",
      title: "Status updates",
      icon: Lightbulb,
      description: "Track project status updates",
    },
    {
      id: "notepad",
      title: "Private notepad",
      icon: FileText,
      description: "Personal notes and reminders",
    },
    {
      id: "draft-comments",
      title: "Draft comments",
      icon: MessageSquare,
      description: "Save draft comments for later",
    },
    {
      id: "learn-asana",
      title: "Learn Asana",
      icon: Lightbulb,
      description: "Tutorials and learning resources",
    },
  ];

  const handleDragStart = (e, widget) => {
    console.log("Drag start:", widget);
    e.dataTransfer.setData("application/json", JSON.stringify(widget));
    e.dataTransfer.effectAllowed = "copy";
  };

  const handleAddClick = (widget) => {
    if (onAddWidget) {
      onAddWidget(widget);
    }
  };

  return (
    <div className="w-80 bg-gray-100 border-l border-gray-200 p-6 h-screen overflow-y-auto shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            Customize home
          </h2>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </div>
        <button
          onClick={onClose}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-full transition-all duration-200 ease-in-out"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Background Section */}
      <div className="mb-8">
        <h3 className="text-sm font-medium text-gray-900 mb-3">Background</h3>
        <div className="grid grid-cols-5 gap-2">
          {backgroundColors.map((bg) => (
            <button
              key={bg.id}
              onClick={() => {
                setSelectedBackground(bg.id);
                onBackgroundChange(bg.id, bg.color);
              }}
              className={`w-8 h-8 rounded-full border-2 transition-all duration-300 ease-in-out transform hover:scale-110 ${
                selectedBackground === bg.id
                  ? "border-gray-400 scale-110 shadow-lg"
                  : "border-gray-200 hover:border-gray-300 hover:shadow-md"
              }`}
              style={{ backgroundColor: bg.color }}
              title={bg.name}
            >
              {selectedBackground === bg.id && (
                <div className="w-full h-full flex items-center justify-center animate-fade-in">
                  <div className="w-3 h-3 bg-white rounded-full shadow-sm"></div>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Widgets Section */}
      <div>
        <p className="text-sm text-gray-600 mb-4">
          Click add or drag widgets below to your home screen. You can also
          reorder and remove them.
        </p>

        <div className="space-y-4">
          {availableWidgets.map((widget) => {
            const Icon = widget.icon;
            return (
              <div
                key={widget.id}
                draggable
                onDragStart={(e) => handleDragStart(e, widget)}
                className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all duration-300 ease-in-out hover:border-gray-300 cursor-move select-none"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-gray-500" />
                    <h4 className="text-sm font-medium text-gray-900">
                      {widget.title}
                    </h4>
                  </div>
                  <button
                    onClick={() => handleAddClick(widget)}
                    className="text-xs text-purple-600 hover:text-purple-700 font-medium transition-colors duration-200 ease-in-out hover:bg-purple-50 px-2 py-1 rounded"
                  >
                    + Add
                  </button>
                </div>

                {/* Widget Preview */}
                <div className="mt-3">
                  {widget.id === "assigned-tasks" && (
                    <div className="space-y-2">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex items-center gap-2">
                          <div className="w-4 h-4 border border-gray-300 rounded"></div>
                          <div className="w-6 h-6 bg-gray-200 rounded-full"></div>
                        </div>
                      ))}
                    </div>
                  )}

                  {widget.id === "status-updates" && (
                    <div className="space-y-2">
                      {[
                        { color: "bg-red-500", width: "w-16" },
                        { color: "bg-orange-500", width: "w-20" },
                        { color: "bg-green-500", width: "w-12" },
                      ].map((bar, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <div className={`w-1 h-4 ${bar.color} rounded`}></div>
                          <div
                            className={`h-2 ${bar.width} bg-gray-200 rounded`}
                          ></div>
                        </div>
                      ))}
                    </div>
                  )}

                  {widget.id === "notepad" && (
                    <div className="bg-white border border-gray-300 rounded p-2 relative">
                      <div className="space-y-1">
                        <div className="h-1 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-1 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-1 bg-gray-200 rounded w-2/3"></div>
                      </div>
                      <div className="absolute bottom-1 right-1 w-3 h-3 bg-gray-300 rounded"></div>
                    </div>
                  )}

                  {widget.id === "draft-comments" && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-green-100 rounded flex items-center justify-center">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        </div>
                        <div className="h-2 bg-gray-200 rounded w-20"></div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-yellow-100 rounded flex items-center justify-center">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                        </div>
                        <div className="h-2 bg-gray-200 rounded w-16"></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CustomizeSidebar;

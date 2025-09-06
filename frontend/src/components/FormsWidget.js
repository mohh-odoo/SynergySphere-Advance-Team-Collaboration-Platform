import React, { useState, useEffect } from "react";
import { FileText, Link, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

const FormsWidget = ({
  textColors,
  cardBackground,
  selectedBackground,
  onRemove,
}) => {
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchForms();
  }, []);

  const fetchForms = async () => {
    try {
      setLoading(true);
      // Mock data for now - you can replace with real API call
      const mockForms = [
        {
          id: 1,
          title: "Project Request Form",
          status: "Active",
          responses: 12,
        },
        { id: 2, title: "Team Feedback Survey", status: "Draft", responses: 0 },
        { id: 3, title: "Client Onboarding", status: "Active", responses: 8 },
      ];
      setForms(mockForms);
    } catch (error) {
      console.error("Error fetching forms:", error);
      toast.error("Failed to fetch forms");
    } finally {
      setLoading(false);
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
          <FileText className={`w-5 h-5 ${textColors.primary}`} />
          <h3 className={`text-lg font-semibold ${textColors.heading}`}>
            Forms
          </h3>
        </div>
        <button
          className={`px-3 py-1 text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors`}
        >
          + Add
        </button>
      </div>

      {/* Forms List */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : forms.length > 0 ? (
          forms.map((form) => (
            <div
              key={form.id}
              className={`flex items-center gap-3 p-2 ${
                selectedBackground === "dark"
                  ? "hover:bg-gray-600"
                  : "hover:bg-gray-50"
              } rounded-md transition-colors`}
            >
              <Link className={`w-4 h-4 ${textColors.muted}`} />
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${textColors.primary} truncate`}>
                  {form.title}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      form.status === "Active"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {form.status}
                  </span>
                  <span className={`text-xs ${textColors.muted}`}>
                    {form.responses} responses
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className={`text-center py-8 ${textColors.muted}`}>
            <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">
              No forms yet. Click + to create your first form.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FormsWidget;

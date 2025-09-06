import React, { useState, useEffect } from "react";
import {
  MessageSquare,
  Plus,
  Edit3,
  Send,
  Trash2,
  X,
  Loader2,
} from "lucide-react";
import api from "../utils/axiosConfig";
import toast from "react-hot-toast";

const DraftCommentsWidget = ({
  textColors,
  cardBackground,
  selectedBackground,
  onRemove,
}) => {
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddingDraft, setIsAddingDraft] = useState(false);
  const [newDraft, setNewDraft] = useState({ content: "", target: "" });
  const [editingDraft, setEditingDraft] = useState(null);

  useEffect(() => {
    fetchDrafts();
  }, []);

  const fetchDrafts = async () => {
    try {
      setLoading(true);
      const response = await api.get(
        "/api/draft-comments?isSent=false&limit=5"
      );
      setDrafts(response.data.data.draftComments);
    } catch (error) {
      console.error("Error fetching draft comments:", error);
      toast.error("Failed to fetch draft comments");
    } finally {
      setLoading(false);
    }
  };

  const handleAddDraft = async () => {
    if (newDraft.content.trim() && newDraft.target.trim()) {
      try {
        const response = await api.post("/api/draft-comments", newDraft);
        setDrafts([response.data.data.draftComment, ...drafts]);
        setNewDraft({ content: "", target: "" });
        setIsAddingDraft(false);
        toast.success("Draft comment created successfully!");
      } catch (error) {
        console.error("Error creating draft comment:", error);
        toast.error("Failed to create draft comment");
      }
    }
  };

  const handleEditDraft = (draft) => {
    setEditingDraft(draft);
    setNewDraft({ content: draft.content, target: draft.target });
  };

  const handleSaveEdit = async () => {
    if (newDraft.content.trim() && newDraft.target.trim()) {
      try {
        const response = await api.put(
          `/api/draft-comments/${editingDraft._id}`,
          newDraft
        );
        setDrafts(
          drafts.map((draft) =>
            draft._id === editingDraft._id
              ? response.data.data.draftComment
              : draft
          )
        );
        setEditingDraft(null);
        setNewDraft({ content: "", target: "" });
        toast.success("Draft comment updated successfully!");
      } catch (error) {
        console.error("Error updating draft comment:", error);
        toast.error("Failed to update draft comment");
      }
    }
  };

  const handleDeleteDraft = async (draftId) => {
    try {
      await api.delete(`/api/draft-comments/${draftId}`);
      setDrafts(drafts.filter((draft) => draft._id !== draftId));
      toast.success("Draft comment deleted successfully!");
    } catch (error) {
      console.error("Error deleting draft comment:", error);
      toast.error("Failed to delete draft comment");
    }
  };

  const handleSendDraft = async (draft) => {
    try {
      await api.post(`/api/draft-comments/${draft._id}/send`);
      setDrafts(drafts.filter((d) => d._id !== draft._id));
      toast.success("Draft comment sent successfully!");
    } catch (error) {
      console.error("Error sending draft comment:", error);
      toast.error("Failed to send draft comment");
    }
  };

  return (
    <div className={`${cardBackground} rounded-lg shadow-sm border p-6`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MessageSquare className={`w-5 h-5 ${textColors.primary}`} />
          <h3 className={`text-lg font-semibold ${textColors.heading}`}>
            Draft comments
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddingDraft(true)}
            className={`p-1 ${textColors.muted} hover:${textColors.secondary} transition-colors`}
          >
            <Plus className="w-4 h-4" />
          </button>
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

      {/* Add/Edit Draft Form */}
      {(isAddingDraft || editingDraft) && (
        <div
          className={`mb-4 p-3 rounded-md border ${
            selectedBackground === "dark"
              ? "bg-gray-600 border-gray-500"
              : "bg-gray-50 border-gray-200"
          }`}
        >
          <input
            type="text"
            placeholder="Comment target (e.g., Project name, Issue #123)..."
            value={newDraft.target}
            onChange={(e) =>
              setNewDraft({ ...newDraft, target: e.target.value })
            }
            className={`w-full mb-2 px-2 py-1 text-sm rounded border ${
              selectedBackground === "dark"
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
            }`}
          />
          <textarea
            placeholder="Write your comment..."
            value={newDraft.content}
            onChange={(e) =>
              setNewDraft({ ...newDraft, content: e.target.value })
            }
            rows={3}
            className={`w-full mb-2 px-2 py-1 text-sm rounded border resize-none ${
              selectedBackground === "dark"
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
            }`}
          />
          <div className="flex items-center gap-2">
            <button
              onClick={editingDraft ? handleSaveEdit : handleAddDraft}
              className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            >
              <Edit3 className="w-3 h-3" />
              {editingDraft ? "Save" : "Save Draft"}
            </button>
            <button
              onClick={() => {
                setIsAddingDraft(false);
                setEditingDraft(null);
                setNewDraft({ content: "", target: "" });
              }}
              className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Drafts List */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : drafts.length > 0 ? (
          drafts.map((draft) => (
            <div
              key={draft._id}
              className={`p-3 rounded-md border transition-colors ${
                selectedBackground === "dark"
                  ? "bg-gray-600 border-gray-500 hover:bg-gray-500"
                  : "bg-gray-50 border-gray-200 hover:bg-gray-100"
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-800`}
                    >
                      {draft.target}
                    </span>
                    <span className={`text-xs ${textColors.muted}`}>
                      {new Date(draft.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className={`text-sm ${textColors.secondary}`}>
                    {draft.content}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={() => handleSendDraft(draft)}
                  className="flex items-center gap-1 px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                >
                  <Send className="w-3 h-3" />
                  Send
                </button>
                <button
                  onClick={() => handleEditDraft(draft)}
                  className={`flex items-center gap-1 px-2 py-1 text-xs ${textColors.muted} hover:${textColors.secondary} transition-colors`}
                >
                  <Edit3 className="w-3 h-3" />
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteDraft(draft._id)}
                  className={`flex items-center gap-1 px-2 py-1 text-xs ${textColors.muted} hover:text-red-500 transition-colors`}
                >
                  <Trash2 className="w-3 h-3" />
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className={`text-center py-8 ${textColors.muted}`}>
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">
              No draft comments yet. Click + to add your first draft.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DraftCommentsWidget;

import React, { useState, useEffect } from "react";
import { FileText, Plus, Edit3, Save, X, Loader2 } from "lucide-react";
import api from "../utils/axiosConfig";
import toast from "react-hot-toast";

const PrivateNotepadWidget = ({
  textColors,
  cardBackground,
  selectedBackground,
  onRemove,
}) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isAddingNote, setIsAddingNote] = useState(false);
  const [newNote, setNewNote] = useState({ title: "", content: "" });
  const [editingNote, setEditingNote] = useState(null);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/notes?limit=5");
      setNotes(response.data.data.notes);
    } catch (error) {
      console.error("Error fetching notes:", error);
      toast.error("Failed to fetch notes");
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (newNote.title.trim() && newNote.content.trim()) {
      try {
        const response = await api.post("/api/notes", newNote);
        setNotes([response.data.data.note, ...notes]);
        setNewNote({ title: "", content: "" });
        setIsAddingNote(false);
        toast.success("Note created successfully!");
      } catch (error) {
        console.error("Error creating note:", error);
        toast.error("Failed to create note");
      }
    }
  };

  const handleEditNote = (note) => {
    setEditingNote(note);
    setNewNote({ title: note.title, content: note.content });
  };

  const handleSaveEdit = async () => {
    if (newNote.title.trim() && newNote.content.trim()) {
      try {
        const response = await api.put(
          `/api/notes/${editingNote._id}`,
          newNote
        );
        setNotes(
          notes.map((note) =>
            note._id === editingNote._id ? response.data.data.note : note
          )
        );
        setEditingNote(null);
        setNewNote({ title: "", content: "" });
        toast.success("Note updated successfully!");
      } catch (error) {
        console.error("Error updating note:", error);
        toast.error("Failed to update note");
      }
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      await api.delete(`/api/notes/${noteId}`);
      setNotes(notes.filter((note) => note._id !== noteId));
      toast.success("Note deleted successfully!");
    } catch (error) {
      console.error("Error deleting note:", error);
      toast.error("Failed to delete note");
    }
  };

  return (
    <div className={`${cardBackground} rounded-lg shadow-sm border p-6`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileText className={`w-5 h-5 ${textColors.primary}`} />
          <h3 className={`text-lg font-semibold ${textColors.heading}`}>
            Private notepad
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddingNote(true)}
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

      {/* Add/Edit Note Form */}
      {(isAddingNote || editingNote) && (
        <div
          className={`mb-4 p-3 rounded-md border ${
            selectedBackground === "dark"
              ? "bg-gray-600 border-gray-500"
              : "bg-gray-50 border-gray-200"
          }`}
        >
          <input
            type="text"
            placeholder="Note title..."
            value={newNote.title}
            onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
            className={`w-full mb-2 px-2 py-1 text-sm rounded border ${
              selectedBackground === "dark"
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
            }`}
          />
          <textarea
            placeholder="Write your note..."
            value={newNote.content}
            onChange={(e) =>
              setNewNote({ ...newNote, content: e.target.value })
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
              onClick={editingNote ? handleSaveEdit : handleAddNote}
              className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            >
              <Save className="w-3 h-3" />
              {editingNote ? "Save" : "Add"}
            </button>
            <button
              onClick={() => {
                setIsAddingNote(false);
                setEditingNote(null);
                setNewNote({ title: "", content: "" });
              }}
              className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
            >
              <X className="w-3 h-3" />
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Notes List */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : notes.length > 0 ? (
          notes.map((note) => (
            <div
              key={note._id}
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
                  {note.title}
                </h4>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleEditNote(note)}
                    className={`p-1 ${textColors.muted} hover:${textColors.secondary} transition-colors`}
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleDeleteNote(note._id)}
                    className={`p-1 ${textColors.muted} hover:text-red-500 transition-colors`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <p className={`text-sm ${textColors.secondary} mb-2`}>
                {note.content}
              </p>
              <span className={`text-xs ${textColors.muted}`}>
                {new Date(note.updatedAt).toLocaleDateString()}
              </span>
            </div>
          ))
        ) : (
          <div className={`text-center py-8 ${textColors.muted}`}>
            <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">
              No notes yet. Click + to add your first note.
            </p>
          </div>
        )}
      </div>

      {notes.length === 0 && !isAddingNote && (
        <div className={`text-center py-8 ${textColors.muted}`}>
          <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">
            No notes yet. Click + to add your first note.
          </p>
        </div>
      )}
    </div>
  );
};

export default PrivateNotepadWidget;

const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Note title is required"],
      trim: true,
      maxlength: [200, "Note title cannot exceed 200 characters"],
    },
    content: {
      type: String,
      required: [true, "Note content is required"],
      trim: true,
      maxlength: [5000, "Note content cannot exceed 5000 characters"],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    isPinned: {
      type: Boolean,
      default: false,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    color: {
      type: String,
      default: "#FFFFFF",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better performance
noteSchema.index({ author: 1, createdAt: -1 });
noteSchema.index({ author: 1, isPinned: -1, createdAt: -1 });
noteSchema.index({ author: 1, isArchived: 1 });

// Virtual for word count
noteSchema.virtual("wordCount").get(function () {
  return this.content.split(/\s+/).filter((word) => word.length > 0).length;
});

// Virtual for character count
noteSchema.virtual("charCount").get(function () {
  return this.content.length;
});

module.exports = mongoose.model("Note", noteSchema);

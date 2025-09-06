const mongoose = require("mongoose");

const draftCommentSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: [true, "Draft content is required"],
      trim: true,
      maxlength: [2000, "Draft content cannot exceed 2000 characters"],
    },
    target: {
      type: String,
      required: [true, "Target is required"],
      trim: true,
      maxlength: [200, "Target cannot exceed 200 characters"],
    },
    targetType: {
      type: String,
      enum: ["task", "project", "general"],
      default: "general",
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isSent: {
      type: Boolean,
      default: false,
    },
    sentAt: {
      type: Date,
      default: null,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes for better performance
draftCommentSchema.index({ author: 1, isSent: 1, createdAt: -1 });
draftCommentSchema.index({ author: 1, targetType: 1 });
draftCommentSchema.index({ targetId: 1 });

// Virtual for word count
draftCommentSchema.virtual("wordCount").get(function () {
  return this.content.split(/\s+/).filter((word) => word.length > 0).length;
});

// Method to mark as sent
draftCommentSchema.methods.markAsSent = function () {
  this.isSent = true;
  this.sentAt = new Date();
  return this;
};

module.exports = mongoose.model("DraftComment", draftCommentSchema);

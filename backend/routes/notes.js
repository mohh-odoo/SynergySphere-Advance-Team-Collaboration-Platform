const express = require("express");
const { body, validationResult } = require("express-validator");
const Note = require("../models/Note");
const auth = require("../middleware/auth");

const router = express.Router();

// @route   GET /api/notes
// @desc    Get user's notes
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    const { isArchived, isPinned, search } = req.query;

    // Build query
    const query = { author: req.user.userId };

    if (isArchived !== undefined) {
      query.isArchived = isArchived === "true";
    }

    if (isPinned !== undefined) {
      query.isPinned = isPinned === "true";
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    const notes = await Note.find(query)
      .populate("author", "name email avatar")
      .sort({ isPinned: -1, updatedAt: -1 });

    res.json({
      success: true,
      data: {
        notes,
      },
    });
  } catch (error) {
    console.error("Get notes error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching notes",
    });
  }
});

// @route   POST /api/notes
// @desc    Create a new note
// @access  Private
router.post(
  "/",
  [
    auth,
    body("title")
      .trim()
      .isLength({ min: 1, max: 200 })
      .withMessage(
        "Note title is required and must be less than 200 characters"
      ),
    body("content")
      .trim()
      .isLength({ min: 1, max: 5000 })
      .withMessage(
        "Note content is required and must be less than 5000 characters"
      ),
    body("tags").optional().isArray().withMessage("Tags must be an array"),
    body("color").optional().isHexColor().withMessage("Invalid color format"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
      }

      const { title, content, tags, color, isPinned } = req.body;

      const note = new Note({
        title,
        content,
        author: req.user.userId,
        tags: tags || [],
        color: color || "#FFFFFF",
        isPinned: isPinned || false,
      });

      await note.save();

      // Populate the note data
      await note.populate("author", "name email avatar");

      res.status(201).json({
        success: true,
        message: "Note created successfully",
        data: {
          note,
        },
      });
    } catch (error) {
      console.error("Create note error:", error);
      res.status(500).json({
        success: false,
        message: "Server error creating note",
      });
    }
  }
);

// @route   GET /api/notes/:id
// @desc    Get note details
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      author: req.user.userId,
    }).populate("author", "name email avatar");

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    res.json({
      success: true,
      data: {
        note,
      },
    });
  } catch (error) {
    console.error("Get note error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching note",
    });
  }
});

// @route   PUT /api/notes/:id
// @desc    Update note
// @access  Private
router.put(
  "/:id",
  [
    auth,
    body("title")
      .optional()
      .trim()
      .isLength({ min: 1, max: 200 })
      .withMessage("Note title must be less than 200 characters"),
    body("content")
      .optional()
      .trim()
      .isLength({ min: 1, max: 5000 })
      .withMessage("Note content must be less than 5000 characters"),
    body("tags").optional().isArray().withMessage("Tags must be an array"),
    body("color").optional().isHexColor().withMessage("Invalid color format"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
      }

      const note = await Note.findOne({
        _id: req.params.id,
        author: req.user.userId,
      });

      if (!note) {
        return res.status(404).json({
          success: false,
          message: "Note not found",
        });
      }

      // Update allowed fields
      const allowedUpdates = [
        "title",
        "content",
        "tags",
        "color",
        "isPinned",
        "isArchived",
      ];
      allowedUpdates.forEach((field) => {
        if (req.body[field] !== undefined) {
          note[field] = req.body[field];
        }
      });

      await note.save();

      // Populate the note data
      await note.populate("author", "name email avatar");

      res.json({
        success: true,
        message: "Note updated successfully",
        data: {
          note,
        },
      });
    } catch (error) {
      console.error("Update note error:", error);
      res.status(500).json({
        success: false,
        message: "Server error updating note",
      });
    }
  }
);

// @route   DELETE /api/notes/:id
// @desc    Delete note
// @access  Private
router.delete("/:id", auth, async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      author: req.user.userId,
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    await Note.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Note deleted successfully",
    });
  } catch (error) {
    console.error("Delete note error:", error);
    res.status(500).json({
      success: false,
      message: "Server error deleting note",
    });
  }
});

module.exports = router;

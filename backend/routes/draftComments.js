const express = require("express");
const { body, validationResult } = require("express-validator");
const DraftComment = require("../models/DraftComment");
const auth = require("../middleware/auth");

const router = express.Router();

// @route   GET /api/draft-comments
// @desc    Get user's draft comments
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    const { isSent, targetType, search } = req.query;

    // Build query
    const query = { author: req.user.userId };

    if (isSent !== undefined) {
      query.isSent = isSent === "true";
    }

    if (targetType) {
      query.targetType = targetType;
    }

    if (search) {
      query.$or = [
        { content: { $regex: search, $options: "i" } },
        { target: { $regex: search, $options: "i" } },
      ];
    }

    const draftComments = await DraftComment.find(query)
      .populate("author", "name email avatar")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        draftComments,
      },
    });
  } catch (error) {
    console.error("Get draft comments error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching draft comments",
    });
  }
});

// @route   POST /api/draft-comments
// @desc    Create a new draft comment
// @access  Private
router.post(
  "/",
  [
    auth,
    body("content")
      .trim()
      .isLength({ min: 1, max: 2000 })
      .withMessage(
        "Draft content is required and must be less than 2000 characters"
      ),
    body("target")
      .trim()
      .isLength({ min: 1, max: 200 })
      .withMessage("Target is required and must be less than 200 characters"),
    body("targetType")
      .optional()
      .isIn(["task", "project", "general"])
      .withMessage("Invalid target type"),
    body("targetId").optional().isMongoId().withMessage("Invalid target ID"),
    body("tags").optional().isArray().withMessage("Tags must be an array"),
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

      const { content, target, targetType, targetId, tags } = req.body;

      const draftComment = new DraftComment({
        content,
        target,
        targetType: targetType || "general",
        targetId: targetId || null,
        author: req.user.userId,
        tags: tags || [],
      });

      await draftComment.save();

      // Populate the draft comment data
      await draftComment.populate("author", "name email avatar");

      res.status(201).json({
        success: true,
        message: "Draft comment created successfully",
        data: {
          draftComment,
        },
      });
    } catch (error) {
      console.error("Create draft comment error:", error);
      res.status(500).json({
        success: false,
        message: "Server error creating draft comment",
      });
    }
  }
);

// @route   GET /api/draft-comments/:id
// @desc    Get draft comment details
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    const draftComment = await DraftComment.findOne({
      _id: req.params.id,
      author: req.user.userId,
    }).populate("author", "name email avatar");

    if (!draftComment) {
      return res.status(404).json({
        success: false,
        message: "Draft comment not found",
      });
    }

    res.json({
      success: true,
      data: {
        draftComment,
      },
    });
  } catch (error) {
    console.error("Get draft comment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error fetching draft comment",
    });
  }
});

// @route   PUT /api/draft-comments/:id
// @desc    Update draft comment
// @access  Private
router.put(
  "/:id",
  [
    auth,
    body("content")
      .optional()
      .trim()
      .isLength({ min: 1, max: 2000 })
      .withMessage("Draft content must be less than 2000 characters"),
    body("target")
      .optional()
      .trim()
      .isLength({ min: 1, max: 200 })
      .withMessage("Target must be less than 200 characters"),
    body("targetType")
      .optional()
      .isIn(["task", "project", "general"])
      .withMessage("Invalid target type"),
    body("targetId").optional().isMongoId().withMessage("Invalid target ID"),
    body("tags").optional().isArray().withMessage("Tags must be an array"),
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

      const draftComment = await DraftComment.findOne({
        _id: req.params.id,
        author: req.user.userId,
      });

      if (!draftComment) {
        return res.status(404).json({
          success: false,
          message: "Draft comment not found",
        });
      }

      // Update allowed fields
      const allowedUpdates = [
        "content",
        "target",
        "targetType",
        "targetId",
        "tags",
      ];
      allowedUpdates.forEach((field) => {
        if (req.body[field] !== undefined) {
          draftComment[field] = req.body[field];
        }
      });

      await draftComment.save();

      // Populate the draft comment data
      await draftComment.populate("author", "name email avatar");

      res.json({
        success: true,
        message: "Draft comment updated successfully",
        data: {
          draftComment,
        },
      });
    } catch (error) {
      console.error("Update draft comment error:", error);
      res.status(500).json({
        success: false,
        message: "Server error updating draft comment",
      });
    }
  }
);

// @route   DELETE /api/draft-comments/:id
// @desc    Delete draft comment
// @access  Private
router.delete("/:id", auth, async (req, res) => {
  try {
    const draftComment = await DraftComment.findOne({
      _id: req.params.id,
      author: req.user.userId,
    });

    if (!draftComment) {
      return res.status(404).json({
        success: false,
        message: "Draft comment not found",
      });
    }

    await DraftComment.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Draft comment deleted successfully",
    });
  } catch (error) {
    console.error("Delete draft comment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error deleting draft comment",
    });
  }
});

// @route   POST /api/draft-comments/:id/send
// @desc    Mark draft comment as sent
// @access  Private
router.post("/:id/send", auth, async (req, res) => {
  try {
    const draftComment = await DraftComment.findOne({
      _id: req.params.id,
      author: req.user.userId,
    });

    if (!draftComment) {
      return res.status(404).json({
        success: false,
        message: "Draft comment not found",
      });
    }

    draftComment.markAsSent();
    await draftComment.save();

    // Populate the draft comment data
    await draftComment.populate("author", "name email avatar");

    res.json({
      success: true,
      message: "Draft comment marked as sent",
      data: {
        draftComment,
      },
    });
  } catch (error) {
    console.error("Send draft comment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error sending draft comment",
    });
  }
});

module.exports = router;

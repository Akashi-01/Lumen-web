const express = require("express");
const User = require("../models/User");
const Talk = require("../models/Talk");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// All routes in /api/saved require an authenticated user
router.use(requireAuth);

// GET /api/saved
router.get("/", async (req, res) => {
  try {
    const ids = req.user.savedTalks || [];
    if (ids.length === 0) {
      return res.json({ talks: [] });
    }

    const docs = await Talk.find({ videoId: { $in: ids } });
    const byId = new Map(docs.map((t) => [t.videoId, t]));
    // Return most recently saved first
    const talks = [...ids]
      .reverse()
      .map((id) => byId.get(id))
      .filter(Boolean);

    return res.json({ talks });
  } catch (err) {
    return res.status(500).json({ error: "Failed to load saved talks" });
  }
});

// POST /api/saved/:videoId
router.post("/:videoId", async (req, res) => {
  try {
    const { videoId } = req.params;
    const talk = await Talk.findOne({ videoId });
    if (!talk) {
      return res.status(404).json({ error: "Talk not found" });
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $addToSet: { savedTalks: videoId } },
      { new: true }
    );

    return res.json({ savedTalks: updated.savedTalks || [] });
  } catch (err) {
    return res.status(500).json({ error: "Failed to save talk" });
  }
});

// DELETE /api/saved/:videoId
router.delete("/:videoId", async (req, res) => {
  try {
    const { videoId } = req.params;
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { savedTalks: videoId } },
      { new: true }
    );

    return res.json({ savedTalks: updated.savedTalks || [] });
  } catch (err) {
    return res.status(500).json({ error: "Failed to remove saved talk" });
  }
});

module.exports = router;

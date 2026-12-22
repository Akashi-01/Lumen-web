const express = require("express");
const User = require("../models/User");
const { signToken, requireAuth } = require("../middleware/auth");

const router = express.Router();

function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    savedTalks: user.savedTalks || [],
    createdAt: user.createdAt,
  };
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ error: "Name, email, and password are required" });
    }

    if (typeof password !== "string" || password.length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists" });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
    });

    const token = signToken(user._id);
    return res.status(201).json({ token, user: formatUser(user) });
  } catch (err) {
    if (err.name === "ValidationError") {
      const firstError = Object.values(err.errors)[0]?.message;
      return res.status(400).json({ error: firstError || "Invalid input" });
    }
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists" });
    }
    return res.status(500).json({ error: "Failed to register user" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password"
    );

    if (!user || !(await user.comparePassword(String(password)))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = signToken(user._id);
    return res.json({ token, user: formatUser(user) });
  } catch (err) {
    return res.status(500).json({ error: "Failed to log in" });
  }
});

// GET /api/auth/me
router.get("/me", requireAuth, (req, res) => {
  return res.json({ user: formatUser(req.user) });
});

// POST /api/auth/logout
router.post("/logout", (_req, res) => {
  return res.json({ message: "Logged out successfully" });
});

module.exports = router;

const express = require("express");
const IrisService = require("../services/irisService");
const db = require("../db"); // adjust path to your db helper
const jwt = require("jsonwebtoken");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "change-this-secret-in-production";

/**
 * POST /iris/enroll
 * Body: { userId, irisTemplate (base64) }
 * Stores only the SHA-256 hash of the template
 */
router.post("/enroll", async (req, res) => {
  try {
    const { userId, irisTemplate } = req.body;
    if (!userId || !irisTemplate) {
      return res.status(400).json({ error: "userId and irisTemplate are required" });
    }

    const templateHash = IrisService.hashTemplate(irisTemplate);

    // Store the hash (never the raw template)
    await db.query(
      `UPDATE users SET iris_template_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [templateHash, userId]
    );

    return res.json({
      success: true,
      message: "Iris template enrolled successfully (hashed only)"
    });
  } catch (err) {
    console.error("Iris enroll error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * POST /iris/verify
 * Body: { userId, irisTemplate (base64) }
 * Returns a short-lived recovery / session token on success
 */
router.post("/verify", async (req, res) => {
  try {
    const { userId, irisTemplate } = req.body;
    if (!userId || !irisTemplate) {
      return res.status(400).json({ error: "userId and irisTemplate are required" });
    }

    const result = await db.query(
      `SELECT iris_template_hash FROM users WHERE id = ?`,
      [userId]
    );

    if (!result || result.length === 0 || !result[0].iris_template_hash) {
      return res.status(404).json({ error: "No iris template enrolled for this user" });
    }

    const incomingHash = IrisService.hashTemplate(irisTemplate);
    const match = IrisService.templatesMatch(
      result[0].iris_template_hash,
      incomingHash
    );

    if (!match) {
      return res.status(401).json({ error: "Iris verification failed" });
    }

    // Success → issue short-lived token (same style as your existing recovery)
    const token = jwt.sign(
      { userId, method: "iris" },
      JWT_SECRET,
      { expiresIn: "10m" }
    );

    return res.json({
      success: true,
      message: "Iris verified",
      token
    });
  } catch (err) {
    console.error("Iris verify error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;

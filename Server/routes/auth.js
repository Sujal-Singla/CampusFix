const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../db");
const { verifyToken } = require("..middleware/auth");

const router = express.Router();

router.post("/regiter", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res
        .status(400)
        .json({ error: "Name, email and password are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 Characters" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const userRole = role ? role.trim().toUpperCase() : "STUDENT";
    const allowedRoles = ["STUDENT", "ADMIN", "STAFF"];

    if (!allowedRoles.includes(userRole)) {
      return res
        .status(400)
        .json({ error: "Role must be STUDENT, ADMIN, or STAFF." });
    }

    const existingUser = await pool.query(
      "select id from users where email = $1",
      [cleanEmail],
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: "Email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `insert into users (name, email, password_hash, role)
          values($1, $2, $3, $4)
          returning id, name, email, role, created_at`,
      [name.trim(), cleanEmail, passwordHash, userRole],
    );
    const newUser = result.rows[0];

    const token = jwt.sign(
      {
        id: newUser.id,
        role: newUser.role,
      },
      process.env.JWT_SECRET,
      { expressIn: "7d" },
    );

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: newUser,
    });
  } catch (error) {
    console.error("Register error:", err.message);
    res.status(500).json({ error: "Server error during registration." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    const cleanEmail = email.trim().toLowerCase();

    const result = await pool.query("select * from users where email = $1", [
      cleanEmail,
    ]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", err.message);
    res.status(500).json({ error: "Server error during login." });
  }
});
router.get("/me", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, role, created_at FROM users WHERE id = $1",
      [req.user.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }

    res.status(200).json({ user: result.rows[0] });
  } catch (err) {
    console.error("Get me error:", err.message);
    res.status(500).json({ error: "Server error while verifying user." });
  }
});

module.exports = router;

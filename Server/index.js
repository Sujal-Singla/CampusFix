const express = require("express");
const cors = require("cors");
require("dotenv").config();
const pool = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("select now()");
    res.json({
      status: "Server is running!",
      dbTime: result.rows[0].now,
    });
  } catch (error) {
    console.error("DB Error:", error.message);
    res.status(500).json({ error: "Database connection failed" });
  }
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

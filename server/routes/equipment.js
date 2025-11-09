import express from "express";
import pool from "../db.js";
import verifyToken from "../middleware/verifyToken.js";

const router = express.Router();

router.post("/", verifyToken, async (req, res) => {
  const { name, category, condition, quantity } = req.body;

  if (!name || !category || !condition || !quantity) {
    return res.status(400).json({ error: "All fields are required" });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Not authorized" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO equipment (name, category, condition, quantity)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, category, condition, quantity]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error adding equipment:", err);
    res.status(500).json({ error: "Failed to add equipment" });
  }
});


router.get("/", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT 
        e.*, 
        br.status AS user_status
      FROM equipment e
      LEFT JOIN borrow_requests br 
        ON e.id = br.equipment_id 
        AND br.user_id = $1 
        AND br.status IN ('PENDING', 'APPROVED')
      ORDER BY e.id ASC
      `,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching equipment:", err);
    res.status(500).json({ error: "Failed to fetch equipment" });
  }
});


router.put("/:id", verifyToken, async (req, res) => {
  const { id } = req.params;
  const { name, category, condition, quantity } = req.body;

  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Not authorized" });
  }

  try {
    const result = await pool.query(
      `UPDATE equipment 
       SET name=$1, category=$2, condition=$3, quantity=$4
       WHERE id=$5 RETURNING *`,
      [name, category, condition, quantity, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Equipment not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating equipment:", err);
    res.status(500).json({ error: "Failed to update equipment" });
  }
});


router.delete("/:id", verifyToken, async (req, res) => {
  const { id } = req.params;

  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Not authorized" });
  }

  try {
    const result = await pool.query("DELETE FROM equipment WHERE id=$1 RETURNING *", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Equipment not found" });
    }

    res.json({ message: "Equipment deleted successfully" });
  } catch (err) {
    console.error("Error deleting equipment:", err);
    res.status(500).json({ error: "Failed to delete equipment" });
  }
});

export default router;

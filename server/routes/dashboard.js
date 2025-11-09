import express from "express";
import pool from "../db.js";
import verifyToken from "../middleware/verifyToken.js";

const router = express.Router();

router.get("/", verifyToken, async (req, res) => {
  try {
    const { category, available } = req.query;
    const userId = req.user.id;

    let q = `
      SELECT 
        e.id,
        e.name,
        e.category,
        e.condition,
        e.quantity AS total_quantity,
        (e.quantity - COALESCE((
          SELECT SUM(br2.quantity)
          FROM borrow_requests br2
          WHERE br2.equipment_id = e.id
          AND br2.status = 'APPROVED'
        ), 0)) AS available_qty,
        (
          SELECT br.status
          FROM borrow_requests br
          WHERE br.user_id = $1 AND br.equipment_id = e.id
          ORDER BY br.id DESC LIMIT 1
        ) AS user_status
      FROM equipment e
      WHERE 1=1
    `;
    const values = [userId];

    if (category) {
      q += ` AND e.category = $${values.length + 1}`;
      values.push(category);
    }

    const result = await pool.query(q, values);
    let data = result.rows;

    if (available === "true") {
      data = data.filter((d) => d.available_qty > 0);
    }

    res.json(data);
  } catch (err) {
    console.error("Error in dashboard route:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;

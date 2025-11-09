import express from "express";
import pool from "../db.js";
import verifyToken from "../middleware/verifyToken.js";

const router = express.Router();

router.post("/", verifyToken, async (req, res) => {
  const userId = req.user.id;
  const { equipment_id, quantity, start_date, end_date } = req.body;

  if (!equipment_id || !quantity || !start_date || !end_date) {
    return res.status(400).json({ error: "Missing fields" });
  }

  try {
    const eq = await pool.query("SELECT * FROM equipment WHERE id = $1", [equipment_id]);
    if (eq.rows.length === 0)
      return res.status(404).json({ error: "Equipment not found" });

    const totalQty = Number(eq.rows[0].quantity || 0);
    if (quantity > totalQty) {
      return res
        .status(400)
        .json({ error: "Requested quantity exceeds total available units" });
    }

    const insertQ = `
      INSERT INTO borrow_requests (user_id, equipment_id, quantity, start_date, end_date, status)
      VALUES ($1,$2,$3,$4,$5,'PENDING')
      RETURNING *
    `;
    const r = await pool.query(insertQ, [userId, equipment_id, quantity, start_date, end_date]);
    res.status(201).json(r.rows[0]);
  } catch (err) {
    console.error("Error creating borrow request:", err);
    res.status(500).json({ error: "Server error" });
  }
});


router.get("/", verifyToken, async (req, res) => {
    const role = req.user.role;
    const userId = req.user.id;

    try {
        let q = `
      SELECT br.*, u.name as user_name, e.name as equipment_name, e.category
      FROM borrow_requests br
      JOIN users u ON u.id = br.user_id
      JOIN equipment e ON e.id = br.equipment_id
    `;
        const values = [];
        if (role === "student") {
            q += " WHERE br.user_id = $1";
            values.push(userId);
        }
        q += " ORDER BY br.id DESC";
        const r = await pool.query(q, values);
        res.json(r.rows);
    } catch (err) {
        console.error("Error fetching borrow requests:", err);
        res.status(500).json({ error: "Server error" });
    }
});

router.patch("/:id/approve", verifyToken, async (req, res) => {
  const role = req.user.role;
  if (role !== "admin" && role !== "staff") {
    return res.status(403).json({ error: "Not authorized" });
  }

  const id = Number(req.params.id);

  try {
    const requestRes = await pool.query("SELECT * FROM borrow_requests WHERE id = $1", [id]);
    if (requestRes.rows.length === 0)
      return res.status(404).json({ error: "Request not found" });

    const request = requestRes.rows[0];
    if (request.status !== "PENDING")
      return res.status(400).json({ error: "Only pending requests can be approved" });

    const eqRes = await pool.query("SELECT * FROM equipment WHERE id = $1", [request.equipment_id]);
    if (eqRes.rows.length === 0)
      return res.status(404).json({ error: "Equipment not found" });

    const totalQty = Number(eqRes.rows[0].quantity || 0);
    if (request.quantity > totalQty)
      return res.status(400).json({ error: "Not enough available units" });

    await pool.query("UPDATE borrow_requests SET status = 'APPROVED' WHERE id = $1", [id]);

    await pool.query(
      "UPDATE equipment SET quantity = quantity - $1 WHERE id = $2",
      [request.quantity, request.equipment_id]
    );

    const updated = await pool.query("SELECT * FROM borrow_requests WHERE id = $1", [id]);
    res.json(updated.rows[0]);
  } catch (err) {
    console.error("Error approving borrow request:", err);
    res.status(500).json({ error: "Server error" });
  }
});


router.patch("/:id/reject", verifyToken, async (req, res) => {
    const role = req.user.role;
    if (role !== "admin" && role !== "staff") return res.status(403).json({ error: "Not authorized" });

    const id = Number(req.params.id);
    try {
        const r = await pool.query("SELECT * FROM borrow_requests WHERE id = $1", [id]);
        if (r.rows.length === 0) return res.status(404).json({ error: "Request not found" });
        const request = r.rows[0];
        if (request.status !== "PENDING") return res.status(400).json({ error: "Only pending requests can be rejected" });

        await pool.query("UPDATE borrow_requests SET status = 'REJECTED' WHERE id = $1", [id]);
        const updated = await pool.query("SELECT * FROM borrow_requests WHERE id = $1", [id]);
        res.json(updated.rows[0]);
    } catch (err) {
        console.error("Error rejecting request:", err);
        res.status(500).json({ error: "Server error" });
    }
});

router.patch("/:id/return", verifyToken, async (req, res) => {
  const role = req.user.role;
  if (role !== "admin" && role !== "staff") {
    return res.status(403).json({ error: "Not authorized" });
  }

  const id = Number(req.params.id);
  try {
    const r = await pool.query("SELECT * FROM borrow_requests WHERE id = $1", [id]);
    if (r.rows.length === 0) return res.status(404).json({ error: "Request not found" });

    const request = r.rows[0];
    if (request.status !== "APPROVED") {
      return res.status(400).json({ error: "Only approved requests can be returned" });
    }

    await pool.query("UPDATE borrow_requests SET status = 'RETURNED' WHERE id = $1", [id]);

    await pool.query(
      "UPDATE equipment SET quantity = quantity + $1 WHERE id = $2",
      [request.quantity, request.equipment_id]
    );

    const updated = await pool.query("SELECT * FROM borrow_requests WHERE id = $1", [id]);
    res.json(updated.rows[0]);
  } catch (err) {
    console.error("Error marking returned:", err);
    res.status(500).json({ error: "Server error" });
  }
});


export default router;
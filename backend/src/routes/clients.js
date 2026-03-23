const express = require("express");
const { body, validationResult } = require("express-validator");
const db = require("../db");

const router = express.Router();

// GET /api/clients — list all clients with task summary
router.get("/", (req, res) => {
  try {
    const clients = db
      .prepare(
        `
      SELECT
        c.*,
        COUNT(t.id)                                        AS total_tasks,
        SUM(CASE WHEN t.status = 'Completed' THEN 1 ELSE 0 END) AS completed_tasks,
        SUM(CASE WHEN t.status NOT IN ('Completed','Cancelled')
                  AND t.due_date < date('now') THEN 1 ELSE 0 END) AS overdue_tasks
      FROM clients c
      LEFT JOIN tasks t ON t.client_id = c.id
      GROUP BY c.id
      ORDER BY c.company_name
    `
      )
      .all();
    res.json({ data: clients });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/clients/:id
router.get("/:id", (req, res) => {
  try {
    const client = db
      .prepare("SELECT * FROM clients WHERE id = ?")
      .get(req.params.id);
    if (!client) return res.status(404).json({ error: "Client not found" });
    res.json({ data: client });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/clients
router.post(
  "/",
  [
    body("company_name").trim().notEmpty().withMessage("company_name is required"),
    body("country").trim().notEmpty().withMessage("country is required"),
    body("entity_type").trim().notEmpty().withMessage("entity_type is required"),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(422).json({ errors: errors.array() });

    try {
      const { company_name, country, entity_type } = req.body;
      const result = db
        .prepare(
          "INSERT INTO clients (company_name, country, entity_type) VALUES (?, ?, ?)"
        )
        .run(company_name, country, entity_type);
      const client = db
        .prepare("SELECT * FROM clients WHERE id = ?")
        .get(result.lastInsertRowid);
      res.status(201).json({ data: client });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

module.exports = router;

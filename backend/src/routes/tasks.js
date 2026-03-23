const express = require("express");
const { body, query, param, validationResult } = require("express-validator");
const db = require("../db");

const router = express.Router({ mergeParams: true });

const VALID_STATUSES = ["Pending", "In Progress", "Completed", "Cancelled"];
const VALID_PRIORITIES = ["Low", "Medium", "High", "Critical"];
const VALID_CATEGORIES = [
  "Tax Filing",
  "Tax Payment",
  "Audit",
  "Regulatory",
  "Secretarial",
  "Payroll",
  "Other",
];

// GET /api/clients/:clientId/tasks
router.get("/", (req, res) => {
  try {
    const client = db
      .prepare("SELECT id FROM clients WHERE id = ?")
      .get(req.params.clientId);
    if (!client) return res.status(404).json({ error: "Client not found" });

    let sql = `
      SELECT *,
        CASE
          WHEN status NOT IN ('Completed','Cancelled') AND due_date < date('now')
          THEN 1 ELSE 0
        END AS is_overdue
      FROM tasks
      WHERE client_id = ?
    `;
    const params = [req.params.clientId];

    if (req.query.status) {
      sql += ` AND status = ?`;
      params.push(req.query.status);
    }
    if (req.query.category) {
      sql += ` AND category = ?`;
      params.push(req.query.category);
    }
    if (req.query.search) {
      sql += ` AND (title LIKE ? OR description LIKE ?)`;
      const term = `%${req.query.search}%`;
      params.push(term, term);
    }

    const sortField = ["due_date", "priority", "created_at", "title"].includes(
      req.query.sort
    )
      ? req.query.sort
      : "due_date";
    const sortDir = req.query.dir === "desc" ? "DESC" : "ASC";
    sql += ` ORDER BY is_overdue DESC, ${sortField} ${sortDir}`;

    const tasks = db.prepare(sql).all(...params);

    // Summary stats
    const stats = db
      .prepare(
        `
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'Pending'     THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) AS in_progress,
        SUM(CASE WHEN status = 'Completed'   THEN 1 ELSE 0 END) AS completed,
        SUM(CASE WHEN status NOT IN ('Completed','Cancelled')
                  AND due_date < date('now') THEN 1 ELSE 0 END) AS overdue
      FROM tasks WHERE client_id = ?
    `
      )
      .get(req.params.clientId);

    res.json({ data: tasks, stats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/clients/:clientId/tasks
router.post(
  "/",
  [
    body("title").trim().notEmpty().withMessage("title is required"),
    body("category")
      .isIn(VALID_CATEGORIES)
      .withMessage(`category must be one of: ${VALID_CATEGORIES.join(", ")}`),
    body("due_date")
      .isISO8601()
      .withMessage("due_date must be a valid date (YYYY-MM-DD)"),
    body("priority")
      .optional()
      .isIn(VALID_PRIORITIES)
      .withMessage(`priority must be one of: ${VALID_PRIORITIES.join(", ")}`),
    body("status")
      .optional()
      .isIn(VALID_STATUSES)
      .withMessage(`status must be one of: ${VALID_STATUSES.join(", ")}`),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(422).json({ errors: errors.array() });

    try {
      const client = db
        .prepare("SELECT id FROM clients WHERE id = ?")
        .get(req.params.clientId);
      if (!client) return res.status(404).json({ error: "Client not found" });

      const { title, description, category, due_date, priority, status } =
        req.body;
      const result = db
        .prepare(
          `INSERT INTO tasks (client_id, title, description, category, due_date, priority, status)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          req.params.clientId,
          title,
          description || null,
          category,
          due_date,
          priority || "Medium",
          status || "Pending"
        );

      const task = db
        .prepare("SELECT * FROM tasks WHERE id = ?")
        .get(result.lastInsertRowid);
      res.status(201).json({ data: task });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// PATCH /api/tasks/:id/status  (mounted at app level)
// We export a separate handler for this
router.patch(
  "/:taskId/status",
  [
    body("status")
      .isIn(VALID_STATUSES)
      .withMessage(`status must be one of: ${VALID_STATUSES.join(", ")}`),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(422).json({ errors: errors.array() });

    try {
      const task = db
        .prepare("SELECT id FROM tasks WHERE id = ? AND client_id = ?")
        .get(req.params.taskId, req.params.clientId);
      if (!task) return res.status(404).json({ error: "Task not found" });

      db.prepare("UPDATE tasks SET status = ? WHERE id = ?").run(
        req.body.status,
        req.params.taskId
      );
      const updated = db
        .prepare("SELECT * FROM tasks WHERE id = ?")
        .get(req.params.taskId);
      res.json({ data: updated });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

module.exports = router;

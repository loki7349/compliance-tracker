const express = require("express");
const cors = require("cors");

const clientsRouter = require("./routes/clients");
const tasksRouter = require("./routes/tasks");

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (_, res) => res.json({ status: "ok" }));

// Routes
app.use("/api/clients", clientsRouter);
app.use("/api/clients/:clientId/tasks", tasksRouter);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✓ Compliance Tracker API running on http://localhost:${PORT}`);
  // Auto-seed on startup if empty
  try {
    require("./seed");
  } catch (e) {
    // seed already ran or not needed
  }
});

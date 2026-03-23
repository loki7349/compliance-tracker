const express = require("express");
const cors = require("cors");
const path = require("path");

const clientsRouter = require("./routes/clients");
const tasksRouter = require("./routes/tasks");

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (_, res) => res.json({ status: "ok" }));

// API Routes
app.use("/api/clients", clientsRouter);
app.use("/api/clients/:clientId/tasks", tasksRouter);

// Serve frontend static files
const frontendDist = path.join(__dirname, "../../frontend/dist");
app.use(express.static(frontendDist));

// SPA fallback — all non-API routes serve index.html
app.get("*", (req, res) => {
  res.sendFile(path.join(frontendDist, "index.html"));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✓ Compliance Tracker running on port ${PORT}`);
  try { require("./seed"); } catch (e) {}
});
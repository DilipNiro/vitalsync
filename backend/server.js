const express = require("express");
const app = express();

app.get("/health", (req, res) => {
  // Résolution du conflit : on conserve timestamp + version (add-endpoint) et uptime + env (update-health)
  res.json({
    status: "ok",
    timestamp: new Date(),
    version: "1.0.0",
    uptime: process.uptime(),
    env: process.env.NODE_ENV,
  });
});

app.get("/api/activities", (req, res) => {
  res.json([]);
});

app.get("/api/users", (req, res) => {
  res.json([{ id: 1, name: "John Doe" }]);
});

app.listen(3000, () => console.log("VitalSync API on :3000"));

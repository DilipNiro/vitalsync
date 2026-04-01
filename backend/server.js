const express = require("express");
const app = express();

app.get("/health", (req, res) => {
  // feature/update-health : ajout du champ uptime et environment
  res.json({ status: "ok", uptime: process.uptime(), env: process.env.NODE_ENV });
});

app.get("/api/activities", (req, res) => {
  res.json([]);
});

app.listen(3000, () => console.log("VitalSync API on :3000"));

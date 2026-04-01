const express = require("express");
const app = express();

app.get("/health", (req, res) => {
  // feature/add-endpoint : ajout du champ version dans la réponse health
  res.json({ status: "ok", timestamp: new Date(), version: "1.0.0" });
});

app.get("/api/activities", (req, res) => {
  res.json([]);
});

app.get("/api/users", (req, res) => {
  res.json([{ id: 1, name: "John Doe" }]);
});

app.listen(3000, () => console.log("VitalSync API on :3000"));

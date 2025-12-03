const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

// Serve seluruh file HTML, CSS, JS
app.use(express.static(__dirname));

// Path ke database JSON
const dbPath = path.join(__dirname, "db", "data.json");

// ---------------------- SAVE WISH ---------------------
app.post("/save-wish", (req, res) => {
  const database = JSON.parse(fs.readFileSync(dbPath, "utf8"));

  database.wish.push({
    text: req.body.text,
    date: new Date().toISOString()
  });

  fs.writeFileSync(dbPath, JSON.stringify(database, null, 2));
  res.json({ success: true, message: "Wish saved!" });
});

// ---------------------- SAVE PLAN ---------------------
app.post("/save-plan", (req, res) => {
  const database = JSON.parse(fs.readFileSync(dbPath, "utf8"));

  database.plan.push({
    items: req.body.items,
    date: new Date().toISOString()
  });

  fs.writeFileSync(dbPath, JSON.stringify(database, null, 2));
  res.json({ success: true, message: "Plan saved!" });
});

// ---------------------- START SERVER ------------------
app.listen(3000, () => {
  console.log("🚀 Server running at: http://localhost:3000");
});

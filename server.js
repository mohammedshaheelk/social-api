const express = require("express");
const fs = require("fs");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(express.json());
app.use(cors());

const dataFile = path.join(__dirname, "data", "events.json");

// POST /api/events → Create event
app.post("/api/events", (req, res) => {
  const { title, description, date, location, maxAttendees } = req.body;

  if (!title || !date || !location || !maxAttendees) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  if (maxAttendees <= 0) {
    return res.status(400).json({ error: "maxAttendees must be positive" });
  }

  const newEvent = {
    eventId: "EVT-" + Date.now(),
    title,
    description: description || "",
    date,
    location,
    maxAttendees,
    currentAttendees: 0,
    status: "upcoming",
  };

  let events = [];
  if (fs.existsSync(dataFile)) {
    events = JSON.parse(fs.readFileSync(dataFile, "utf8"));
  }
  events.push(newEvent);

  fs.writeFileSync(dataFile, JSON.stringify(events, null, 2));
  res.status(201).json(newEvent);
});

// GET /api/events → Fetch all events
app.get("/api/events", (req, res) => {
  try {
    if (!fs.existsSync(dataFile)) {
      return res.json([]);
    }
    const events = JSON.parse(fs.readFileSync(dataFile, "utf8"));
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: "Failed to load events" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));

// Weather Journal — Express server
// - Serves the front-end from /website
// - Proxies OpenWeather so the API key stays on the server (never in the browser)
// - Keeps the latest journal entry in memory (the original Udacity "projectData" endpoint)

require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
const port = process.env.PORT || 5000;
const API_KEY = process.env.OPENWEATHER_API_KEY;
const OWM_URL = "https://api.openweathermap.org/data/2.5/weather";

if (!API_KEY) {
  console.warn("⚠  OPENWEATHER_API_KEY is not set — copy .env.example to .env and add your key.");
}

// Setup empty JS object to act as endpoint for all routes
let projectData = {};

app.use(express.json());
app.use(cors());
app.use(express.static("website"));

// GET /api/weather?q=Paris   or   /api/weather?lat=..&lon=..
app.get("/api/weather", async (req, res) => {
  const { q, lat, lon } = req.query;
  if (!q && !(lat && lon)) {
    return res.status(400).json({ message: "Provide a city (q) or coordinates (lat, lon)." });
  }
  if (!API_KEY) {
    return res.status(500).json({ message: "Server is missing OPENWEATHER_API_KEY." });
  }

  const params = new URLSearchParams({ appid: API_KEY, units: "metric" });
  if (q) params.set("q", q);
  else { params.set("lat", lat); params.set("lon", lon); }

  try {
    const response = await fetch(`${OWM_URL}?${params}`);
    const data = await response.json();
    // OpenWeather returns { cod, message } on errors (e.g. "city not found")
    res.status(response.status).json(data);
  } catch (error) {
    console.error("OpenWeather request failed:", error.message);
    res.status(502).json({ message: "Weather service is unreachable. Try again later." });
  }
});

// POST /addweather — save the latest entry
app.post("/addweather", (req, res) => {
  projectData = req.body;
  res.send(projectData);
});

// GET /getweather — read the latest entry
app.get("/getweather", (req, res) => {
  res.send(projectData);
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

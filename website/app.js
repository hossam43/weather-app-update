/* Global Variables */
const app = document.getElementById("weather-app");
const form = document.getElementById("search-form");
const searchInput = document.getElementById("search");
const locateBtn = document.getElementById("locate");
const statusMsg = document.getElementById("status");
const fullDate = document.getElementById("time-date");
const cityName = document.getElementById("name");
const temp = document.getElementById("temp");
const condition = document.getElementById("condition");
const clouds = document.getElementById("clouds");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const feelsLike = document.getElementById("feels-like");
const icon = document.getElementById("icon");
const cityList = document.querySelector(".cities");

const DEFAULT_CITY = "London";
const LAST_CITY_KEY = "weather-journal:last-city";

// Map OpenWeather icon codes (01..50) to background images
const BACKGROUNDS = {
  "01": "clear",
  "02": "clouds",
  "03": "clouds",
  "04": "clouds",
  "09": "rain",
  "10": "lightrain",
  "11": "rain",
  "13": "snow",
  "50": "mist",
};

// Format the city's local time as "HH:mm - Weekday, D Mon YYYY"
// OpenWeather gives `dt` (UTC seconds) and `timezone` (offset in seconds).
const formatLocalTime = (dt, offsetSeconds) => {
  const local = new Date((dt + offsetSeconds) * 1000);
  const time = local.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  const date = local.toLocaleDateString([], {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return `${time} - ${date}`;
};

// Fetch weather once (through our server, which holds the API key)
const getWeather = async (query) => {
  const params = new URLSearchParams(query);
  const response = await fetch(`/api/weather?${params}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
};

// Post the journal entry to the server in /addweather route
const postWeatherData = async (url = "", postData = {}) => {
  const response = await fetch(url, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(postData),
  });
  return response.json();
};

// Read the latest entry back from the server and paint the UI
const upDateUI = async () => {
  const data = await (await fetch("/getweather")).json();

  temp.innerHTML = `${Math.round(data.temperature)}&deg;C`;
  feelsLike.textContent = `${Math.round(data.feelsLike)}°C`;
  fullDate.textContent = data.date;
  cityName.textContent = data.stateName;
  humidity.textContent = `${data.humidity}%`;
  condition.textContent = data.condition;
  wind.textContent = `${data.wind} km/h`;
  clouds.textContent = `${data.clouds}%`;

  const dayOrNight = data.icon.endsWith("n") ? "night" : "day";
  icon.src = `./icons/${dayOrNight}/${data.icon}.png`;
  icon.alt = data.condition;

  const bg = BACKGROUNDS[data.icon.slice(0, 2)];
  if (bg) app.style.backgroundImage = `url(./Images/${dayOrNight}/${bg}.jpg)`;

  document.title = `${data.stateName} · ${Math.round(data.temperature)}°C — Weather Journal`;
};

const setStatus = (message = "") => {
  statusMsg.textContent = message;
  statusMsg.hidden = !message;
};

// Main flow: API -> server -> UI
const loadWeather = async (query) => {
  setStatus("Loading…");
  try {
    const weather = await getWeather(query);

    const dataObject = {
      date: formatLocalTime(weather.dt, weather.timezone),
      temperature: weather.main.temp,
      feelsLike: weather.main.feels_like,
      stateName: weather.name,
      humidity: weather.main.humidity,
      condition: weather.weather[0].main,
      wind: Math.round(weather.wind.speed * 3.6), // m/s -> km/h
      clouds: weather.clouds.all,
      icon: weather.weather[0].icon,
    };

    await postWeatherData("/addweather", dataObject);
    await upDateUI();
    localStorage.setItem(LAST_CITY_KEY, weather.name);
    setStatus();
  } catch (error) {
    setStatus(error.message.charAt(0).toUpperCase() + error.message.slice(1));
  }
};

// Search (button click or Enter key)
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const search = searchInput.value.trim();
  if (!search) return;
  loadWeather({ q: search });
  searchInput.value = "";
});

// Quick city shortcuts
cityList.addEventListener("click", (e) => {
  const city = e.target.closest(".city");
  if (city) loadWeather({ q: city.dataset.city || city.textContent });
});

// Weather at the user's current location
locateBtn.addEventListener("click", () => {
  if (!("geolocation" in navigator)) {
    setStatus("Geolocation is not supported by this browser.");
    return;
  }
  setStatus("Finding your location…");
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => loadWeather({ lat: coords.latitude.toFixed(4), lon: coords.longitude.toFixed(4) }),
    () => setStatus("Location permission denied — search for a city instead."),
    { timeout: 10000 }
  );
});

// Load the last searched city (or the default) on page load
window.addEventListener("DOMContentLoaded", () => {
  loadWeather({ q: localStorage.getItem(LAST_CITY_KEY) || DEFAULT_CITY });
});

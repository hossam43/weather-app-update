# Weather Journal App 🌦

A weather app that fetches live conditions from the OpenWeather API through a small Express server and updates the UI dynamically. The background and icons change with the weather and with day or night in the searched city.

![project Image](./website/Images/finalOutput/finalOut.jpg)

## Features

- **Search any city** (button or Enter key), or tap one of the quick-city shortcuts
- **📍 Use my location**: weather for your current coordinates through the browser Geolocation API
- **Day / night aware UI**: backgrounds and icons follow the city's local day or night 🌫

![data Image](./website/Images/finalOutput/night-cloud.png)

- **Local time of the searched city**, calculated from the API's timezone offset (not your computer's clock)
- **Weather details**: feels like, cloud cover, humidity and wind in km/h
- **Remembers your last city** between visits
- **Friendly errors**: an unknown city or network problem shows a message instead of failing silently

![data Image](./website/Images/finalOutput/day-cloud.png)

## How it works

```
Browser ──GET /api/weather?q=city──► Express server ──► OpenWeather API
   │                                   (API key lives here, in .env)
   ├──POST /addweather  (save journal entry)
   └──GET  /getweather  (read it back → update UI)
```

The API key is kept on the server. The browser only talks to your own server, so the key is never shipped to visitors.

## Getting Started

Requirements: **Node.js 18+**

```bash
git clone https://github.com/hossam43/weather-app-update.git
cd weather-app-update
npm install
cp .env.example .env        # then paste your OpenWeather key into .env
npm run dev                 # or: npm start
```

Open **http://localhost:5000**.

Get a free API key at [openweathermap.org](https://home.openweathermap.org/api_keys).

## Project Structure

```
weather-app-update/
├── server.js          # Express: static files + OpenWeather proxy + journal routes
├── .env.example       # copy to .env and add your key
└── website/
    ├── index.html
    ├── style.css
    ├── app.js         # fetch → post → update UI
    ├── icons/         # day / night weather icons
    └── Images/        # day / night backgrounds
```

## Tech

HTML, CSS, vanilla JavaScript (async/await, Fetch, Geolocation), Node.js, Express.

## Credits

The Weather Journal app is the second project in Udacity's Professional Front-End Web Development Nanodegree.

## Author

Hossam Ayman · [Portfolio](https://master--hossam-ayman.netlify.app/) · [GitHub](https://github.com/hossam43)

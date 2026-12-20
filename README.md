# LookUp Weather

A single-page, CRED-styled weather lookup app. Search any city (or tap a popular-city chip) to see current conditions on a premium dark weather card with a one-line "weather mood" verdict.

**Live concept:** "Check the sky's credit score before you step out."

## Features

- Search current weather for any city worldwide (WeatherAPI.com `current.json`)
- 10 popular-city quick chips (Mumbai, Delhi, Bengaluru, Hyderabad, Chennai, Kolkata, Pune, Ahmedabad, New York, London)
- Premium CRED-inspired dark UI (gold/purple accents, card-first layout)
- Current conditions card: city, region/country, local time, icon, temp (°C), feels-like, humidity, wind (kph), UV
- "Weather mood" pill: a plain-language verdict derived from temperature, humidity, and wind
- Developer-friendly API response viewer (Formatted/Raw JSON) with copy button
- Default city on load: Mumbai
- Static site (no backend, no build step, no framework)

## Tech

- Plain HTML, CSS, and JavaScript (single `index.html`)
- [WeatherAPI.com](https://www.weatherapi.com/) Realtime API

## Setup / Run locally

This is a static page. You can open `index.html` directly, or serve it locally:

```bash
# Python
python -m http.server 5500

# then open http://localhost:5500
```

## Configuration

The WeatherAPI key is currently embedded in `index.html` for this static demo (per the project spec). For a real deployment, move the key behind a serverless proxy and keep secrets in environment variables.

A local `.env` file is used to store project tokens/keys (not committed):

```env
WEATHER_API_KEY=...
GITHUB_TOKEN=...
GITHUB_REPO=...
VERCEL_TOKEN=...
```

## Deployment

Deployed as a static site on Vercel.

## Attribution

Powered by [WeatherAPI.com](https://www.weatherapi.com/). Not a real credit score, just vibes.

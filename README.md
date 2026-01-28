# Snow Together

A community-powered snow clearing coordinator for New York City. Residents signal for help, volunteers accept and navigate to tasks, and coordinators monitor everything from a real-time dashboard.

Built with React 19, Gemini AI, Mapbox GL JS, and Open-Meteo weather data.

## Features

### Resident View
- **Signal Button** -- One tap to request help. Automatically detects your location via GPS, checks live weather/snowfall conditions, and creates a prioritized help request.
- **AI Chat Assistant** -- Conversational interface powered by Gemini 2.5 Flash. Asks for your name, address, and special needs, then registers the request with accurate geocoded coordinates. Designed with large fonts and high contrast for accessibility.
- **Simulated Voice Input** -- Microphone button pre-fills a sample message for quick interaction.

### Volunteer View
- **Task List** -- Pending requests sorted by distance from your location (Haversine formula). Each card shows resident name, address, urgency level, snowfall, temperature, and any special notes.
- **Navigation Map** -- Accept a task to see a full-screen Mapbox map with walking directions from your location to the resident. Mark tasks complete when done.
- **Volunteer Selector** -- Switch between seeded volunteer identities to simulate different perspectives across NYC boroughs.

### Coordinator Dashboard
- **Stats Panel** -- Live counts for total, pending, matched, and completed requests. Shows critical request count, average snowfall, and volunteer availability.
- **Heatmap** -- Mapbox dark-theme map with a heatmap layer weighted by urgency. Individual markers for every request (red = critical, amber = standard, purple = matched, green = completed) with popups showing full details.
- **Request Table** -- All requests in a sortable table with color-coded urgency and status badges.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + Vite |
| Styling | Tailwind CSS v4 (Vite plugin) |
| AI | Google Gemini 2.5 Flash via `@google/generative-ai` |
| Weather | Open-Meteo REST API (free, no key required) |
| Maps | Mapbox GL JS v3 (heatmaps, directions, markers) |
| State | React Context + `useReducer` (single shared store) |
| Geocoding | Mapbox forward/reverse geocoding |

## Getting Started

### Prerequisites
- Node.js 18+
- A [Mapbox access token](https://account.mapbox.com/access-tokens/)
- A [Google Gemini API key](https://aistudio.google.com/apikey)

### Setup

```bash
# Clone the repo
git clone https://github.com/your-username/snow-together.git
cd snow-together

# Install dependencies
npm install

# Create your environment file
cp .env.example .env
```

Edit `.env` and add your keys:

```
VITE_MAPBOX_TOKEN=your_mapbox_token_here
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

### Run

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── main.jsx                         # Entry point, wraps App in AppProvider
├── App.jsx                          # Persona router (Resident/Volunteer/Coordinator)
├── index.css                        # Tailwind imports + custom animations
├── context/
│   └── AppContext.jsx               # Shared state: requests, volunteers, chat, persona
├── hooks/
│   ├── useGeolocation.js            # Browser geolocation with NYC fallback
│   └── useGemini.js                 # Gemini chat session + recursive tool-call loop
├── services/
│   ├── weatherService.js            # Open-Meteo fetch + priority calculation
│   ├── geminiService.js             # SDK init, system prompt, tool declarations
│   ├── mapboxService.js             # Map init, heatmap, routes, geocoding
│   └── haversine.js                 # Distance between coordinates
├── data/
│   └── mockVolunteers.js            # 7 seeded volunteers across NYC boroughs
├── components/
│   ├── common/
│   │   └── PersonaSwitcher.jsx      # Top nav tabs
│   ├── resident/
│   │   ├── ResidentContainer.jsx
│   │   ├── SignalButton.jsx         # Pulsing red "I Need Help" button
│   │   ├── ChatInterface.jsx        # Chat UI with Gemini
│   │   └── ChatBubble.jsx
│   ├── volunteer/
│   │   ├── VolunteerContainer.jsx
│   │   ├── TaskList.jsx             # Distance-sorted pending requests
│   │   ├── TaskCard.jsx             # Request details + Accept button
│   │   └── NavigationMap.jsx        # Mapbox with walking directions
│   └── coordinator/
│       ├── AdminDashboard.jsx
│       ├── StatsPanel.jsx           # Aggregate metrics
│       ├── HeatmapView.jsx          # Mapbox heatmap + request markers
│       └── RequestTable.jsx         # All requests table
└── utils/
    ├── constants.js                 # Config values and thresholds
    └── formatters.js                # Display formatting helpers
```

## How It Works

1. **Resident signals for help** -- either via the Signal button (auto GPS + weather) or by chatting with the AI assistant, which gathers their name, address, and needs before registering the request.

2. **Requests are geocoded and prioritized** -- addresses are forward-geocoded via Mapbox for accurate coordinates. Open-Meteo weather data determines urgency: >4" snowfall or <0°F = Critical.

3. **Volunteers see nearby tasks** -- pending requests appear sorted by distance. Accepting a task shows a walking route on a full-screen map. Completing it frees the volunteer for the next task.

4. **Coordinators monitor everything** -- a real-time dashboard with stats, a heatmap of all request locations weighted by urgency, and a detailed table of every request.

5. **All views share one state** -- switching personas shows the same data from different perspectives. A request created in Resident view immediately appears in Volunteer and Coordinator views.

## Design Decisions

- **Ephemeral state** -- all data resets on page reload (prototype constraint, no backend)
- **Single Context** -- one shared store avoids sync issues across the three personas
- **Gemini tool-call loop** -- recursive: Gemini calls tools -> results sent back -> repeat until text response
- **Geolocation fallback** -- defaults to Times Square (40.758, -73.9855) if browser denies permission
- **Forward geocoding** -- when users provide an address in chat, it's geocoded to real coordinates so the heatmap and volunteer navigation are accurate
- **Dark theme** -- `dark-v11` Mapbox style for high contrast with the red/amber heatmap

## License

MIT

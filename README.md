# Dashboard Application

A comprehensive dashboard interface built with Next.js, TypeScript, and Redux that visualizes dynamic data over a map and timeline with polygon creation and color-coded data display.

## Screenshots
<img src="/screenshots/ss1.png" alt="App Screenshot"
width="300">
<img src="/screenshots/ss2.png" alt="App Screenshot"
width="300">
<img src="/screenshots/ss3.png" alt="App Screenshot"
width="300">

## Features

- **Timeline Slider**: Interactive hourly timeline spanning 30 days (15 days before/after today)
  - Single handle mode for specific time selection
  - Dual-ended range slider for time window selection
- **Interactive Map**: Leaflet-based map with polygon drawing capabilities
- **Polygon Management**: Draw, view, and delete polygons (3-12 points)
- **Data Visualization**: Color-coded polygons based on configurable thresholds
- **Open-Meteo API Integration**: Real-time weather data fetching
- **Responsive Design**: Mobile-friendly interface

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, React 19
- **State Management**: Redux Toolkit
- **UI Components**: shadcn/ui, Tailwind CSS
- **Mapping**: Leaflet, React-Leaflet
- **Styling**: Tailwind CSS

## Prerequisites

- Node.js 19+ 
- npm package manager

## Installation

1. Clone the repository:
``` bash
git clone https://github.com/IamAbhinavSINGH/InteractiveMap-Dashboard
```

2. Install dependencies:
```
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Libraries Used

### Leaflet
Leaflet is an open-source JavaScript library for interactive maps, widely used for web mapping applications. It's used in this application to render maps.

### Redux Toolkit
Redux Toolkit (RTK) is the official and recommended library for efficient Redux development, addressing common pain points like excessive boilerplate and complex configurations. It's used in this application to manage the complex polygons, api responses and further state management.

## API Configuration

### Open-Meteo API

This application uses the Open-Meteo API for weather data. **No API key is required** as it's a free service.

- **Base URL**: \`https://archive-api.open-meteo.com/v1/archive\`
- **Documentation**: [https://open-meteo.com/en/docs/historical-weather-api](https://open-meteo.com/en/docs/historical-weather-api)

The API provides historical weather data including:
- Temperature (2m above ground)
- Humidity
- Wind speed
- Precipitation

## Usage

### Timeline Slider
- **Single Mode**: Click and drag the handle to select a specific hour
- **Range Mode**: Toggle to range mode and drag both ends to select a time window
- **Navigation**: Use arrow keys or click on timeline for precise selection

### Map Interaction
- **Pan**: Click and drag to move the map
- **Reset**: Use the reset button to return to center

### Polygon Drawing
1. Click "Draw Polygon" button to start drawing mode
2. Click on map to add points (minimum 3, maximum 12)
3. click "Finish" to complete polygon
4. configure color rules
5. Polygon will be colored based on current timeline selection

### Data Configuration
- **Field Selection**: Choose which data field to visualize (e.g., temperature_2m)
- **Threshold Rules**: Set color rules using operators (<, >, <=, >=, =)
- **Color Mapping**: Assign colors to different value ranges

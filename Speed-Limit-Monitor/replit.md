# SpeedWatch - Real-Time Speedometer & Speed Limit Tracker

## Overview
A real-time speedometer web app that uses GPS to measure speed of motion and compares it against road speed limits fetched from OpenStreetMap.

## Features
- Real-time speed measurement using browser Geolocation API
- Beautiful animated speedometer gauge with needle
- Road speed limit fetching from OpenStreetMap Overpass API
- Visual warnings when exceeding speed limit
- Trip statistics (max speed, avg speed, distance, duration, altitude, heading)
- Toggle between km/h and mph
- Dark/light theme toggle
- Responsive mobile-first design

## Architecture
- **Frontend**: React + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Express.js serving API endpoints
- **No database** - this is a real-time tracking app with no persistence needed
- **Speed Limit Data**: OpenStreetMap Overpass API (free, no API key)

## Project Structure
- `client/src/pages/speedometer.tsx` - Main speedometer page
- `client/src/components/speedometer-gauge.tsx` - SVG speedometer gauge component
- `client/src/components/speed-limit-badge.tsx` - Speed limit display badge
- `client/src/components/trip-stats.tsx` - Trip statistics grid
- `client/src/hooks/use-geolocation.ts` - GPS tracking hook
- `client/src/hooks/use-speed-limit.ts` - Speed limit fetching hook
- `server/routes.ts` - API endpoint for speed limit lookup

## API Endpoints
- `GET /api/speed-limit?lat=XX&lon=YY` - Returns `{ speedLimit: number|null, roadName: string|null }`

## Running
- `npm run dev` starts the Express backend + Vite frontend on port 5000

# Shower Status Tracker

A simple, beautiful real-time shower occupancy tracker. Built with Node.js and WebSockets for family or shared housing use.

## Features
- **Real-time Sync**: Uses WebSockets to update all connected devices instantly.
- **Glassmorphism UI**: Beautiful, modern interface that changes color based on status (Blue = Free, Orange = Occupied).
- **Auto-timeout**: Automatically clears status after 20 minutes to prevent 'ghost' sessions.
- **Privacy First**: No authentication required for local use; profiles are selected via UI.

## Tech Stack
- **Backend**: Node.js, Express
- **Real-time**: WebSockets (ws)
- **Frontend**: Vanilla HTML/CSS/JS

## Setup
1. Clone the repository.
2. Install dependencies: `npm install`
3. Start the server: `npm start`
4. Access via your server's IP or hostname on port 3000.

See [nexus/QUICKREF.md](nexus/QUICKREF.md) for detailed deployment instructions.

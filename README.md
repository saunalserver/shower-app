# Shower Status Tracker

A sleek, real-time occupancy monitor designed for shared households or offices. Built with a modern glassmorphism aesthetic, it provides instant visual feedback on bathroom availability across all connected devices.

## ✨ Key Features
- **Instant Synchronization**: Powered by WebSockets for real-time status updates. When one person taps, everyone sees it instantly.
- **Glassmorphism UI**: A beautiful, minimalist interface that dynamically changes its theme based on occupancy (✨ Blue for Free, 🚿 Orange for Occupied).
- **Auto-Timeout**: Includes intelligent server-side monitoring that automatically clears sessions after a set duration (default: 20 mins) to prevent 'ghost' occupancy.
- **Profile-Based Tracking**: Users select their profile once (saved locally), allowing the whole household to see who is currently using the facilities.
- **Lightweight & Fast**: Built with a minimal Node.js/Express backend and a single-file vanilla JavaScript frontend for maximum performance and zero build-step overhead.

## 🛠️ Tech Stack
- **Backend**: Node.js, Express
- **Real-time**: WebSockets (`ws`)
- **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism), JavaScript
- **Discovery**: Support for mDNS/Avahi local hostname discovery

## 🚀 Quick Start
1. **Clone the repository**
2. **Install dependencies**: `npm install`
3. **Start the server**: `npm start`
4. **Access**: Navigate to `http://<your-server-ip>:3000` on any device on your local network.

## 🔧 Customization
- **Users**: Easily add or remove household members by editing the user buttons in `public/index.html`.
- **Timeout**: Adjust the `TIMEOUT_MS` constant in `server.js` to change the auto-clear duration.

## 🛡️ License
MIT

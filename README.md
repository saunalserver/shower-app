# Shower Status Tracker

A sleek, real-time occupancy monitor designed for shared households or offices. Built with a modern glassmorphism aesthetic, it provides instant visual feedback on bathroom availability across all connected devices.

| **Live demo — tap on one phone, both flip instantly** | **First visit — pick your profile** |
|---|---|
| ![Two phones side by side: one taps I'm showering, both turn orange with a live countdown, then back to blue](docs/img/demo.gif) | ![Profile selection screen](docs/img/select.png) |

One tap on any phone and every screen in the house flips between the two themes instantly.

## ✨ Key Features
- **Instant Synchronization**: Powered by Server-Sent Events for real-time status updates. When one person taps, everyone sees it instantly (and the browser auto-reconnects for free).
- **Glassmorphism UI**: A beautiful, minimalist interface that dynamically changes its theme based on occupancy (✨ Blue for Free, 🚿 Orange for Occupied).
- **Auto-Timeout**: Intelligent server-side monitoring automatically clears sessions after a set duration (default: 20 mins) to prevent "ghost" occupancy.
- **Profile-Based Tracking**: Users select their profile once (saved locally), allowing the whole household to see who is currently using the facilities.
- **Local-First**: Runs entirely on your network. No accounts, no API keys, no data leaves your LAN.
- **Lightweight & Fast**: A single zero-dependency Node.js server (stdlib only — no `npm install` needed) and a single-file vanilla JavaScript frontend. ~15 MB RAM.

## 🛠️ Tech Stack
- **Backend**: Node.js stdlib (`http`) — **zero npm dependencies**
- **Real-time**: Server-Sent Events (SSE) + plain `fetch` POSTs
- **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism), JavaScript
- **Discovery**: mDNS/Avahi local hostname discovery (`.local` addresses)

## 🚀 Setup

You need [Node.js](https://nodejs.org) (18+) installed. That's the only prerequisite — **no API keys or accounts are needed**, the app is fully self-contained on your local network.

**Option A — Interactive wizard (recommended)**

```bash
./setup.sh
```

The wizard asks for your port, session timeout, and the names + emojis of your household members, then configures everything for you.

**Option B — Manual**

```bash
node server.js   # that's it — no npm install, zero deps
```

Then open the app on any device on your local network.

## 📡 Access URLs

| Where | URL |
|---|---|
| LAN, IP | `http://<server-ip>:3000` |
| LAN, hostname | `http://your-server.local:3000` (or `http://your-server.local/shower` via Caddy) |
| Tailscale, IP | `http://<tailscale-ip>:3000` |
| Tailscale, hostname | `http://your-server:3000` (MagicDNS) or `http://your-server/shower` |

The app binds `0.0.0.0:3000` and the frontend uses only relative paths, so it works identically direct or behind the `/shower` reverse-proxy path.

## ▶️ Usage

1. Open the app on your phone and tap your name (remembered on that device).
2. Tap **"I'M SHOWERING"** when you start — every other device instantly turns orange and shows who's in and for how long.
3. Tap **"I'M DONE"** when finished — everyone sees "All clear" (blue).
4. Forgot to stop? The server auto-clears the session after the timeout.

A family-friendly quick-start guide lives in [`FAMILY.md`](FAMILY.md).

## 🔧 Configuration

Everything is configured in two constants at the top of [`server.js`](server.js):

| Setting | Default | What it does |
|---|---|---|
| `PORT` | `3000` | Port the server listens on (all interfaces; override with the `PORT` environment variable) |
| `TIMEOUT_MS` | `20 * 60 * 1000` | Auto-clear an occupied session after 20 minutes |

**Household members** are buttons in `public/index.html` between the
`USER_GRID_START` / `USER_GRID_END` markers — edit them by hand, or let
`./setup.sh` generate them:

```html
<!-- USER_GRID_START -->
<button class="user-btn" data-name="Alex">🧑 Alex</button>
<!-- USER_GRID_END -->
```

## 🔄 Run on Boot (systemd)

A template unit is included. Edit the two paths and user in `shower-app.service`, then:

```bash
sudo cp shower-app.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now shower-app
```

The unit auto-restarts on crash, caps memory at 100 MB, and logs to `shower.log`.

## 📡 Access via `hostname.local` (mDNS)

Install the included Avahi service file to advertise the app on your LAN:

```bash
sudo cp shower-app.service.avahi /etc/avahi/services/shower-app.service
```

Devices on the same network can then reach it at `http://<your-hostname>.local:3000` (adjust the port in the file if you changed it). macOS and iOS discover this automatically.

## 🛡️ License
MIT

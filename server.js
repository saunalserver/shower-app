const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const path = require("path");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = 3000;
const TIMEOUT_MS = 20 * 60 * 1000; // 15 minutes

// Shower state
let state = {
  user: null,
  startTime: null
};

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// Health check endpoint
app.get("/health", (req, res) => {
  const clientCount = wss.clients.size;
  res.json({
    status: "ok",
    uptime: process.uptime(),
    clients: clientCount,
    shower: {
      occupied: state.user !== null,
      user: state.user,
      elapsedMs: state.startTime ? Date.now() - state.startTime : 0
    }
  });
});

// Broadcast state to all connected clients
function broadcast() {
  const message = JSON.stringify({
    type: "state",
    user: state.user,
    startTime: state.startTime,
    remainingMs: state.startTime ? Math.max(0, TIMEOUT_MS - (Date.now() - state.startTime)) : null
  });
  
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// Check for timeout
function checkTimeout() {
  if (state.user && state.startTime) {
    if (Date.now() - state.startTime >= TIMEOUT_MS) {
      console.log(`Auto-timeout: ${state.user} exceeded 15 minutes`);
      state.user = null;
      state.startTime = null;
      broadcast();
    }
  }
}

// Check timeout every 30 seconds
setInterval(checkTimeout, 30000);

// WebSocket handling
wss.on("connection", (ws) => {
  console.log("Client connected");
  
  // Send current state to new client
  ws.send(JSON.stringify({
    type: "state",
    user: state.user,
    startTime: state.startTime,
    remainingMs: state.startTime ? Math.max(0, TIMEOUT_MS - (Date.now() - state.startTime)) : null
  }));
  
  ws.on("message", (message) => {
    try {
      const data = JSON.parse(message);
      
      if (data.type === "start") {
        // User starting shower
        state.user = data.user;
        state.startTime = Date.now();
        console.log(`${data.user} started showering`);
        broadcast();
      } else if (data.type === "stop") {
        // User stopping shower (only if they are the current user)
        if (state.user === data.user) {
          console.log(`${data.user} finished showering`);
          state.user = null;
          state.startTime = null;
          broadcast();
        }
      }
    } catch (e) {
      console.error("Error parsing message:", e);
    }
  });
  
  ws.on("close", () => {
    console.log("Client disconnected");
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Shower app running at http://0.0.0.0:${PORT}`);
});

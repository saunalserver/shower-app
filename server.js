// Shower occupancy tracker — zero dependencies (Node stdlib only).
// Push via SSE (/events), actions via POST /api/start and /api/stop.
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3000;
const TIMEOUT_MS = 20 * 60 * 1000; // auto-clear after 20 min

let state = { user: null, startTime: null };
const clients = new Set(); // open SSE responses

const snapshot = () => ({
  user: state.user,
  startTime: state.startTime,
  remainingMs: state.startTime ? Math.max(0, TIMEOUT_MS - (Date.now() - state.startTime)) : null
});

function broadcast() {
  const msg = `data: ${JSON.stringify(snapshot())}\n\n`;
  for (const res of clients) res.write(msg);
}

// Auto-timeout + SSE keepalive ping
setInterval(() => {
  if (state.user && Date.now() - state.startTime >= TIMEOUT_MS) {
    console.log(`Auto-timeout: ${state.user} exceeded ${TIMEOUT_MS / 60000} minutes`);
    state = { user: null, startTime: null };
    broadcast();
  }
}, 30000);
setInterval(() => { for (const res of clients) res.write(": ping\n\n"); }, 30000);

const index = fs.readFileSync(path.join(__dirname, "public", "index.html"));

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;

  if (req.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    return res.end(index);
  }

  if (req.method === "GET" && pathname === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({
      status: "ok",
      occupied: state.user !== null,
      user: state.user,
      elapsedMs: state.startTime ? Date.now() - state.startTime : 0,
      clients: clients.size
    }));
  }

  if (req.method === "GET" && pathname === "/events") {
    res.writeHead(200, {
      "content-type": "text/event-stream",
      "cache-control": "no-cache",
      connection: "keep-alive"
    });
    res.write(`data: ${JSON.stringify(snapshot())}\n\n`);
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }

  if (req.method === "POST" && (pathname === "/api/start" || pathname === "/api/stop")) {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      try {
        const { user } = JSON.parse(body);
        if (pathname === "/api/start" && user) {
          state = { user, startTime: Date.now() };
          console.log(`${user} started showering`);
        } else if (pathname === "/api/stop" && state.user === user) {
          state = { user: null, startTime: null };
          console.log(`${user} finished showering`);
        }
        broadcast();
      } catch (e) {
        console.error("Bad request body:", e.message);
      }
      res.writeHead(204);
      res.end();
    });
    return;
  }

  res.writeHead(404, { "content-type": "text/plain" });
  res.end("not found");
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Shower app running on http://0.0.0.0:${PORT} (zero deps)`);
});

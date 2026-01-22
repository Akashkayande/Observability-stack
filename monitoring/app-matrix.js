const express = require("express");
const client = require("prom-client");

const app = express();
const PORT = process.env.PORT || 5000;

/* ============================
   PROMETHEUS SETUP
============================ */

// Create registry
const register = new client.Registry();

// Collect default metrics
client.collectDefaultMetrics({
  register,
  prefix: "mern_app_",
});

// HTTP request counter
const httpRequestsTotal = new client.Counter({
  name: "http_requests_total",
  help: "Total HTTP requests",
  labelNames: ["method", "route", "status_code"],
  registers: [register],
});

// HTTP request duration histogram
const httpRequestDurationSeconds = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request latency",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.1, 0.3, 0.5, 1, 1.5, 2, 5],
  registers: [register],
});

// Middleware
app.use((req, res, next) => {
  const route = req.route?.path || req.path;

  const endTimer = httpRequestDurationSeconds.startTimer({
    method: req.method,
    route,
  });

  res.on("finish", () => {
    httpRequestsTotal.inc({
      method: req.method,
      route,
      status_code: res.statusCode,
    });

    endTimer({ status_code: res.statusCode });
  });

  next();
});

/* ============================
   ROUTES
============================ */

app.get("/api/health", (req, res) => {
  res.json({ status: "UP" });
});

app.get("/api/users", (req, res) => {
  res.json({ users: ["akash", "devops", "engineer"] });
});

// Metrics endpoint
app.get("/metrics", async (req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

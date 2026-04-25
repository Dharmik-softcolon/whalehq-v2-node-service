// node-backend/src/index.js
require("dotenv").config();

const express     = require("express");
const cors        = require("cors");
const helmet      = require("helmet");
const morgan      = require("morgan");
const compression = require("compression");
const rateLimit   = require("express-rate-limit");
const http        = require("http");
const WebSocket   = require("ws");

const db = require("./db");

const authRoutes        = require("./routes/auth");
const tradesRoutes      = require("./routes/trades");
const signalsRoutes     = require("./routes/signals");
const analyticsRoutes   = require("./routes/analytics");
const systemRoutes      = require("./routes/system");
const performanceRoutes = require("./routes/performance");
const errorHandler      = require("./middleware/errorHandler");
const { setupWebSocketProxy } = require("./services/websocketProxy");

const app    = express();
const server = http.createServer(app);

// ── Middleware ─────────────────────────────────────────────────
app.use(helmet());
app.use(compression());
app.use(cors({ origin: "*", credentials: true }));
app.use(morgan("combined"));
app.use(express.json());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 500 }));

// ── Routes ─────────────────────────────────────────────────────
app.use("/api/auth",        authRoutes);
app.use("/api/trades",      tradesRoutes);
app.use("/api/signals",     signalsRoutes);
app.use("/api/analytics",   analyticsRoutes);
app.use("/api/system",      systemRoutes);
app.use("/api/performance", performanceRoutes);

// ── Health ─────────────────────────────────────────────────────
app.get("/health", async (req, res) => {
    const mongoHealth = await db.healthCheck();
    res.json({
        status:  "ok",
        time:    new Date().toISOString(),
        mongodb: mongoHealth,
    });
});

app.use(errorHandler);

// ── WebSocket proxy ────────────────────────────────────────────
const wss = new WebSocket.Server({ server, path: "/ws/live" });
setupWebSocketProxy(wss);

// ── Start ──────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;

async function start() {
    try {
        await db.connect();
        server.listen(PORT, () => {
            console.log(`✅ Node backend running on port ${PORT}`);
            console.log(`✅ MongoDB connected`);
        });
    } catch (err) {
        console.error("❌ Startup failed:", err.message);
        process.exit(1);
    }
}

start();

// ── Graceful shutdown ──────────────────────────────────────────
process.on("SIGTERM", async () => {
    console.log("SIGTERM received — shutting down");
    await db.disconnect();
    server.close(() => process.exit(0));
});
// node-backend/src/services/websocketProxy.js
const WebSocket = require("ws");

const PYTHON_WS = (process.env.PYTHON_ENGINE_URL || "http://localhost:8000")
    .replace("http", "ws") + "/ws/live";

module.exports.setupWebSocketProxy = function setupWebSocketProxy(wss) {
    wss.on("connection", (clientWs) => {
        console.log("Dashboard WS client connected");

        let pythonWs;
        try {
            pythonWs = new WebSocket(PYTHON_WS);
        } catch (e) {
            console.error("Cannot connect to Python WS:", e.message);
            return;
        }

        pythonWs.on("message", (data) => {
            if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.send(data.toString());
            }
        });

        pythonWs.on("error", (err) => {
            console.error("Python WS error:", err.message);
        });

        clientWs.on("close", () => {
            pythonWs.close();
        });
    });
};
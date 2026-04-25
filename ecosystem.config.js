// node-backend/ecosystem.config.js
module.exports = {
    apps: [
        {
            name:         "trading-node",
            script:       "src/index.js",
            cwd:          __dirname,

            // ── Instances ──────────────────────────────────────────
            instances:    1,          // 1 instance (WebSocket needs single process)
            exec_mode:    "fork",     // fork mode for WebSocket support

            // ── Environment ────────────────────────────────────────
            env_production: {
                NODE_ENV: "production",
            },

            // ── Restart policy ─────────────────────────────────────
            autorestart:          true,
            watch:                false,
            max_memory_restart:   "512M",
            restart_delay:        5000,   // wait 5s before restart
            max_restarts:         10,
            min_uptime:           "10s",

            // ── Logging ────────────────────────────────────────────
            log_date_format:      "YYYY-MM-DD HH:mm:ss IST",
            error_file:           "./logs/node-error.log",
            out_file:             "./logs/node-out.log",
            merge_logs:           true,

            // ── Node.js args ───────────────────────────────────────
            node_args:            "--max-old-space-size=512",
        },
    ],
};
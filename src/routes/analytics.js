// node-backend/src/routes/analytics.js
const router = require("express").Router();
const auth   = require("../middleware/auth");
const proxy  = require("../services/pythonProxy");
const db     = require("../db");

const tok = (req) => req.headers.authorization?.split(" ")[1];

router.get("/daily", auth, async (req, res, next) => {
    try {
        const data = await proxy.get(
            `/api/analytics/daily?days=${req.query.days || 30}`,
            tok(req),
        );
        res.json(data);
    } catch (e) {
        // Fallback: query MongoDB directly
        try {
            const stats = await db.getDailyStats(parseInt(req.query.days) || 30);
            res.json(stats);
        } catch (dbErr) {
            next(dbErr);
        }
    }
});

router.get("/summary", auth, async (req, res, next) => {
    try {
        res.json(await proxy.get("/api/analytics/summary", tok(req)));
    } catch (e) {
        next(e);
    }
});

module.exports = router;
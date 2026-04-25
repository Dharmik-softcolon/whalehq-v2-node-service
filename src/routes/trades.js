// node-backend/src/routes/trades.js
const router = require("express").Router();
const auth   = require("../middleware/auth");
const proxy  = require("../services/pythonProxy");
const db     = require("../db");

const tok = (req) => req.headers.authorization?.split(" ")[1];

// Get all trades — try Python engine first, fallback to MongoDB direct
router.get("/", auth, async (req, res, next) => {
    try {
        const data = await proxy.get(
            `/api/trades?limit=${req.query.limit || 50}`,
            tok(req),
        );
        res.json(data);
    } catch (e) {
        // Fallback: query MongoDB directly
        try {
            const status = req.query.status;
            const query  = status ? { status } : {};
            const trades = await db.getTrades(query, parseInt(req.query.limit) || 50);
            res.json(trades);
        } catch (dbErr) {
            next(dbErr);
        }
    }
});

router.get("/open", auth, async (req, res, next) => {
    try {
        res.json(await proxy.get("/api/trades/open", tok(req)));
    } catch (e) {
        // Fallback: get OPEN trades from MongoDB
        try {
            const trades = await db.getTrades({ status: "OPEN" }, 10);
            res.json(trades);
        } catch (dbErr) {
            next(dbErr);
        }
    }
});

router.post("/:id/close", auth, async (req, res, next) => {
    try {
        res.json(await proxy.post(`/api/trades/${req.params.id}/close`, {}, tok(req)));
    } catch (e) {
        next(e);
    }
});

module.exports = router;
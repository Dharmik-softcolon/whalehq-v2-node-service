// node-backend/src/routes/signals.js
const router = require("express").Router();
const auth   = require("../middleware/auth");
const proxy  = require("../services/pythonProxy");
const db     = require("../db");

const tok = (req) => req.headers.authorization?.split(" ")[1];

router.get("/", auth, async (req, res, next) => {
    try {
        const data = await proxy.get(
            `/api/signals?limit=${req.query.limit || 100}`,
            tok(req),
        );
        res.json(data);
    } catch (e) {
        // Fallback: query MongoDB directly
        try {
            const signals = await db.getSignals({}, parseInt(req.query.limit) || 100);
            res.json(signals);
        } catch (dbErr) {
            next(dbErr);
        }
    }
});

module.exports = router;
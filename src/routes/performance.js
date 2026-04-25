// node-backend/src/routes/performance.js
const router = require("express").Router();
const auth   = require("../middleware/auth");
const proxy  = require("../services/pythonProxy");

const tok = (req) => req.headers.authorization?.split(" ")[1];

router.get("/stocks",       auth, async (req, res, next) => {
    try { res.json(await proxy.get("/api/analytics/stocks",       tok(req))); }
    catch(e) { next(e); }
});

router.get("/signal-types", auth, async (req, res, next) => {
    try { res.json(await proxy.get("/api/analytics/signal-types", tok(req))); }
    catch(e) { next(e); }
});

router.get("/time-of-day",  auth, async (req, res, next) => {
    try { res.json(await proxy.get("/api/analytics/time-of-day",  tok(req))); }
    catch(e) { next(e); }
});

router.get("/score-buckets",auth, async (req, res, next) => {
    try { res.json(await proxy.get("/api/analytics/score-buckets",tok(req))); }
    catch(e) { next(e); }
});

module.exports = router;
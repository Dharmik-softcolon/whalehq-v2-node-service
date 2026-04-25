// node-backend/src/routes/system.js
const router = require("express").Router();
const auth   = require("../middleware/auth");
const proxy  = require("../services/pythonProxy");

const tok = (req) => req.headers.authorization?.split(" ")[1];

router.get("/status",           auth, async (req, res, next) => {
    try { res.json(await proxy.get("/api/status", tok(req))); }
    catch(e) { next(e); }
});

router.get("/stocks",           auth, async (req, res, next) => {
    try { res.json(await proxy.get("/api/stocks", tok(req))); }
    catch(e) { next(e); }
});

router.get("/stocks/:symbol",   auth, async (req, res, next) => {
    try { res.json(await proxy.get(`/api/stocks/${req.params.symbol}`, tok(req))); }
    catch(e) { next(e); }
});

router.post("/halt",            auth, async (req, res, next) => {
    try { res.json(await proxy.post("/api/control/halt", {}, tok(req))); }
    catch(e) { next(e); }
});

router.post("/resume",          auth, async (req, res, next) => {
    try { res.json(await proxy.post("/api/control/resume", {}, tok(req))); }
    catch(e) { next(e); }
});

router.post("/emergency-close", auth, async (req, res, next) => {
    try { res.json(await proxy.post("/api/control/emergency-close", {}, tok(req))); }
    catch(e) { next(e); }
});

router.post("/zerodha-token",   auth, async (req, res, next) => {
    try { res.json(await proxy.post("/api/control/zerodha-token", req.body, tok(req))); }
    catch(e) { next(e); }
});

module.exports = router;
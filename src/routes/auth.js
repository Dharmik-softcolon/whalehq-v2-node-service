// node-backend/src/routes/auth.js
const router = require("express").Router();
const jwt    = require("jsonwebtoken");

router.post("/login", async (req, res, next) => {
    try {
        const { password } = req.body;
        if (password !== process.env.DASHBOARD_PASSWORD) {
            return res.status(401).json({ error: "Invalid password" });
        }
        const token = jwt.sign(
            { sub: "dashboard" },
            process.env.JWT_SECRET,
            { expiresIn: "24h" },
        );
        res.json({ token });
    } catch (e) {
        next(e);
    }
});

module.exports = router;
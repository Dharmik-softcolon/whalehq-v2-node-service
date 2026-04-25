// node-backend/src/services/pythonProxy.js
const axios = require("axios");

const PYTHON_URL = process.env.PYTHON_ENGINE_URL || "http://localhost:8000";

const pythonClient = axios.create({
    baseURL: PYTHON_URL,
    timeout: 10000,
});

// Forward auth header automatically
pythonClient.interceptors.request.use((config) => {
    return config;
});

module.exports = {
    async get(path, token) {
        const res = await pythonClient.get(path, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return res.data;
    },

    async post(path, data, token) {
        const res = await pythonClient.post(path, data, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return res.data;
    },
};
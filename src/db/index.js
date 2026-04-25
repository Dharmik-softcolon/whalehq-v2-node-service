// node-backend/src/db/index.js
/**
 * MongoDB connection for Node backend using native driver.
 * Most DB operations go through Python engine.
 * Node uses this for health checks and direct queries if needed.
 */
const { MongoClient } = require("mongodb");

let client = null;
let db     = null;

async function connect() {
    if (client) return db;

    client = new MongoClient(process.env.MONGODB_URL, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS:         5000,
        maxPoolSize:              10,
    });

    await client.connect();
    db = client.db(process.env.MONGODB_DB_NAME || "trading_db");
    console.log("MongoDB connected (Node backend)");
    return db;
}

async function getDb() {
    if (!db) await connect();
    return db;
}

async function healthCheck() {
    try {
        const database = await getDb();
        await database.command({ ping: 1 });
        return { connected: true };
    } catch (err) {
        return { connected: false, error: err.message };
    }
}

async function disconnect() {
    if (client) {
        await client.close();
        client = null;
        db     = null;
    }
}

// ── Collection helpers ────────────────────────────────────────

async function getCollection(name) {
    const database = await getDb();
    return database.collection(name);
}

async function getTrades(query = {}, limit = 50, sort = { created_at: -1 }) {
    const col    = await getCollection("trades");
    const cursor = col.find(query, { projection: { _id: 0 } })
        .sort(sort)
        .limit(limit);
    return cursor.toArray();
}

async function getSignals(query = {}, limit = 100) {
    const col    = await getCollection("signals");
    const cursor = col.find(query, { projection: { _id: 0 } })
        .sort({ created_at: -1 })
        .limit(limit);
    return cursor.toArray();
}

async function getDailyStats(limit = 30) {
    const col    = await getCollection("daily_stats");
    const cursor = col.find({}, { projection: { _id: 0 } })
        .sort({ date: -1 })
        .limit(limit);
    return cursor.toArray();
}

module.exports = {
    connect,
    getDb,
    getCollection,
    healthCheck,
    disconnect,
    getTrades,
    getSignals,
    getDailyStats,
};
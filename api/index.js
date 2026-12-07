
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const serverless = require("serverless-http");

require("dotenv").config();

const users = require("../routes/users");
const events = require("../routes/events");
const matchRoutes = require("../routes/matches");
const playerRoutes = require("../routes/players");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection reuse
let cachedConnection = null;

async function connectToDatabase() {
    if (cachedConnection && mongoose.connection.readyState === 1) {
        return;
    }

    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is not configured.");
    }

    if (!cachedConnection) {
        cachedConnection = mongoose.connect(process.env.MONGO_URI);
    }

    try {
        await cachedConnection;
    } catch (error) {
        cachedConnection = null;
        throw error;
    }
}

// Connect to database before handling API requests
app.use(async (req, res, next) => {
    try {
        await connectToDatabase();
        next();
    } catch (error) {
        console.error("MongoDB connection error:", error);

        res.status(500).json({
            success: false,
            message: "Database connection failed.",
        });
    }
});

// Health check
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Shpageeza API is running on Vercel!",
    });
});

// API routes
app.use("/api/users", users);
app.use("/api/events", events);
app.use("/api/matches", matchRoutes);
app.use("/api/players", playerRoutes);

// Export Express app and serverless handler
module.exports = app;
module.exports.handler = serverless(app);

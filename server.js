
const express = require("express");
const app = express();
const cors = require("cors");

const users = require("./routes/users");
const connectDB = require("./lib/db");
const events = require("./routes/events");
const matchRoutes = require("./routes/matches");
const playerRoutes = require("./routes/players");

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API routes
app.use("/api/users", users);
app.use("/api/events", events);
app.use("/api/matches", matchRoutes);
app.use("/api/players", playerRoutes);

// Health check
app.get("/", (req, res) => {
    res.send("Shpageeza API is running!");
});

// Connect database and start server
connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Database connection failed:", error);
        process.exit(1);
    });

module.exports = app;

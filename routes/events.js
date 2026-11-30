
const express = require("express");
const router = express.Router();

const {
    getEvents,
    createEvent,
    updateEvent,
    deleteEvent,
} = require("../controllers/eventController");

const authMiddleware = require("../middleware/authMiddleware");

// Public route
router.get("/", getEvents);

// Admin routes
router.post("/", authMiddleware, createEvent);
router.patch("/:id", authMiddleware, updateEvent);
router.delete("/:id", authMiddleware, deleteEvent);

module.exports = router;

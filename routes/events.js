const express = require("express");
const router = express.Router();

const eventController = require("../controllers/eventController");
const { auth } = require("../middleware/auth");

// Routes
router.get("/", eventController.getEvents);
router.get("/:id", eventController.getEventById);
router.post("/", auth, eventController.createEvent);
router.patch("/:id", auth, eventController.updateEvent);
router.delete("/:id", auth, eventController.deleteEvent);

// ✅ IMPORTANT: export router (not object)
module.exports = router;
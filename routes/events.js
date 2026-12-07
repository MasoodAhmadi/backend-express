const express = require("express");
const router = express.Router();

const eventController = require("../controllers/eventController");
const { auth } = require("../middleware/auth");

// Routes
router.get("/", eventController.getEvents);

router.get("/tournaments/current", eventController.getCurrentTournaments);
router.get("/tournaments/past", eventController.getPastTournaments);

router.get("/:id", eventController.getEventById);

router.post("/", eventController.createEvent);
router.patch("/:id", auth, eventController.updateEvent);
router.post(
    "/:id/register/player",
    eventController.registerEventPlayer
)
router.delete("/:id", auth, eventController.deleteEvent);

// ✅ IMPORTANT: export router (not object)
module.exports = router;
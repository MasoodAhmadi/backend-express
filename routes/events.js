
const express = require("express");
const router = express.Router();

const eventController = require("../controllers/eventController");
const { auth, superAdmin } = require("../middleware/auth");
const playerPhotoUpload = require("../middleware/playerPhotoUpload");

// Get events
router.get("/", eventController.getEvents);

// Tournament listings
router.get("/tournaments/current", eventController.getCurrentTournaments);
router.get("/tournaments/past", eventController.getPastTournaments);

// Register players with optional photo upload
router.post(
    "/:id/register/player",
    playerPhotoUpload.single("photo"),
    eventController.registerEventPlayer
);

// Register teams
router.post("/:id/register/team", eventController.registerEventTeam);

// Manage registered teams
router.patch(
    "/:id/teams/:teamId",
    auth,
    superAdmin,
    eventController.updateEventTeam
);

router.delete(
    "/:id/teams/:teamId",
    auth,
    superAdmin,
    eventController.deleteEventTeam
);

router.patch(
    "/:id/teams/:teamId/status",
    auth,
    superAdmin,
    eventController.updateEventTeamStatus
);

// Update tournament status
router.patch(
    "/:id/tournament/status",
    eventController.updateTournamentStatus
);

// Get event by ID
router.get("/:id", eventController.getEventById);

// Create, update and delete events
router.post("/", eventController.createEvent);

router.patch(
    "/:id",
    auth,
    eventController.updateEvent
);

router.delete(
    "/:id",
    auth,
    superAdmin,
    eventController.deleteEvent
);

module.exports = router;

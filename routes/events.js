
const express = require("express");
const router = express.Router();

const eventController = require("../controllers/eventController");
const { auth, superAdmin } = require("../middleware/auth");
const playerPhotoUpload = require("../middleware/playerPhotoUpload");

// ==========================================
// EVENT ROUTES
// ==========================================

// Get all events
router.get("/", eventController.getEvents);

// Get event by ID
router.get("/:id", eventController.getEventById);

// Create event
router.post("/", eventController.createEvent);

// Update event
router.patch(
    "/:id",
    auth,
    eventController.updateEvent
);

// Delete event
router.delete(
    "/:id",
    auth,
    superAdmin,
    eventController.deleteEvent
);


// ==========================================
// TOURNAMENT ROUTES
// ==========================================

// Get current tournaments
router.get(
    "/tournaments/current",
    eventController.getCurrentTournaments
);

// Get past tournaments
router.get(
    "/tournaments/past",
    eventController.getPastTournaments
);

// Update tournament registration status
router.patch(
    "/:id/tournament/status",
    eventController.updateTournamentStatus
);


// ==========================================
// TOURNAMENT PLAYER REGISTRATION
// ==========================================

// Register player with optional photo
router.post(
    "/:id/register/player",
    playerPhotoUpload.single("photo"),
    eventController.registerEventPlayer
);


// ==========================================
// TOURNAMENT TEAM REGISTRATION
// ==========================================

// Register team
router.post(
    "/:id/register/team",
    eventController.registerEventTeam
);

// Update registered team
router.patch(
    "/:id/teams/:teamId",
    auth,
    superAdmin,
    eventController.updateEventTeam
);

// Delete registered team
router.delete(
    "/:id/teams/:teamId",
    auth,
    superAdmin,
    eventController.deleteEventTeam
);

// Approve or reject registered team
router.patch(
    "/:id/teams/:teamId/status",
    auth,
    superAdmin,
    eventController.updateEventTeamStatus
);

module.exports = router;

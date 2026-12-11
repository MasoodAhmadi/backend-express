
const express = require("express");
const router = express.Router();

const eventController = require("../controllers/eventController");
const { auth, superAdmin } = require("../middleware/auth");
const playerPhotoUpload = require("../middleware/playerPhotoUpload");

// ==========================================
// EVENT ROUTES
// ==========================================

router.get("/", eventController.getEvents);
router.get("/:id", eventController.getEventById);

router.post("/", eventController.createEvent);

router.patch("/:id", auth, eventController.updateEvent);

router.delete(
    "/:id",
    auth,
    superAdmin,
    eventController.deleteEvent
);

// ==========================================
// TOURNAMENT ROUTES
// ==========================================

router.get(
    "/tournaments/current",
    eventController.getCurrentTournaments
);

router.get(
    "/tournaments/past",
    eventController.getPastTournaments
);

router.patch(
    "/:id/tournament/status",
    auth,
    superAdmin,
    eventController.updateTournamentStatus
);

// ==========================================
// TOURNAMENT PLAYER REGISTRATION
// ==========================================

router.post(
    "/:id/register/player",
    playerPhotoUpload.single("photo"),
    eventController.registerEventPlayer
);

// Update registered tournament player
router.patch(
    "/:id/players/:playerId",
    auth,
    superAdmin,
    eventController.updateEventPlayer
);

// Delete registered tournament player
router.delete(
    "/:id/players/:playerId",
    auth,
    superAdmin,
    eventController.deleteEventPlayer
);

// Approve or reject registered tournament player
router.patch(
    "/:id/players/:playerId/status",
    auth,
    superAdmin,
    eventController.updateEventPlayerStatus
);

router.patch(
    "/:id/players/:playerId",
    auth,
    superAdmin,
    eventController.updateEventPlayer
);

router.delete(
    "/:id/players/:playerId",
    auth,
    superAdmin,
    eventController.deleteEventPlayer
);

router.patch(
    "/:id/players/:playerId/status",
    auth,
    superAdmin,
    eventController.updateEventPlayerStatus
);

// ==========================================
// TOURNAMENT TEAM REGISTRATION
// ==========================================

router.post(
    "/:id/register/team",
    eventController.registerEventTeam
);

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

module.exports = router;

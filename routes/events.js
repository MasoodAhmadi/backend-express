
const express = require("express");
const router = express.Router();

const eventController = require("../controllers/eventController");
const { auth, superAdmin } = require("../middleware/auth");

// Get events
router.get("/", eventController.getEvents);

// Tournament listings
router.get("/tournaments/current", eventController.getCurrentTournaments);
router.get("/tournaments/past", eventController.getPastTournaments);

// Register players and teams
router.post("/:id/register/player", eventController.registerEventPlayer);
router.post("/:id/register/team", eventController.registerEventTeam);
router.post(
    "/:id/register/team",
    eventController.registerEventTeam
);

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

// Update tournament status
router.patch("/:id/tournament/status", eventController.updateTournamentStatus);

// Get event by ID
router.get("/:id", eventController.getEventById);

// Create, update and delete events
router.post("/", eventController.createEvent);
router.patch("/:id", auth, eventController.updateEvent);
router.delete("/:id", auth, eventController.deleteEvent);

module.exports = router;

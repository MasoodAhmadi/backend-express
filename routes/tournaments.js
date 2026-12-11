
// const express = require("express");
// const router = express.Router();

// const {
//     getTournaments,
//     getCurrentTournament,
//     getPastTournaments,
//     createTournament,
//     registerTournamentPlayer,
//     registerTournamentTeam,
//     updateTournamentStatus,
// } = require("../controllers/tournamentController");

// const { auth, superAdmin } = require("../middleware/auth");

// // Public tournament listing
// router.get("/current", getCurrentTournament);
// router.get("/past", getPastTournaments);
// router.get("/", getTournaments);

// // Public registrations
// router.post("/:id/register/player", registerTournamentPlayer);
// router.post("/:id/register/team", registerTournamentTeam);

// // Superadmin creates tournaments
// router.post("/", createTournament);
// router.patch("/:id/status", auth, superAdmin, updateTournamentStatus);

// module.exports = router;

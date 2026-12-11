
// const connectDB = require("../lib/db");
// const Tournament = require("../models/Tournament");
// const Player = require("../models/Player");
// const Event = require("../models/Event");

// const PUBLIC_PLAYER_FIELDS =
//     "name jerseyNumber city role photo age battingStyle bowlingStyle matches runs wickets centuries description status";

// // Reusable population for public tournament pages
// const populateRegistrations = (query) => {
//     return query
//         .populate({
//             path: "playerRegistrations.player",
//             select: PUBLIC_PLAYER_FIELDS,
//         })
//         .populate({
//             path: "teamRegistrations.players",
//             select: PUBLIC_PLAYER_FIELDS,
//         });
// };

// // GET ALL TOURNAMENTS
// exports.getTournaments = async (req, res) => {
//     try {
//         await connectDB();

//         const tournaments = await Tournament.find()
//             .select("-playerRegistrations -teamRegistrations")
//             .sort({ year: -1, createdAt: -1 })
//             .lean();

//         return res.json({
//             success: true,
//             data: tournaments,
//         });
//     } catch (error) {
//         console.error("Get tournaments error:", error);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to fetch tournaments.",
//         });
//     }
// };

// // GET CURRENT REGISTRATION TOURNAMENT
// exports.getCurrentTournament = async (req, res) => {
//     try {
//         await connectDB();

//         const tournament = await populateRegistrations(
//             Tournament.findOne({ status: "registration-open" })
//                 .sort({ year: -1, createdAt: -1 })
//         ).lean();

//         return res.json({
//             success: true,
//             data: tournament,
//         });
//     } catch (error) {
//         console.error("Current tournament error:", error);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to fetch current tournament.",
//         });
//     }
// };

// // GET COMPLETED TOURNAMENTS
// exports.getPastTournaments = async (req, res) => {
//     try {
//         await connectDB();

//         const tournaments = await populateRegistrations(
//             Tournament.find({ status: "completed" })
//                 .sort({ year: -1, startDate: -1 })
//         ).lean();

//         return res.json({
//             success: true,
//             data: tournaments,
//         });
//     } catch (error) {
//         console.error("Past tournaments error:", error);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to fetch past tournaments.",
//         });
//     }
// };

// // ADMIN: CREATE TOURNAMENT
// exports.createTournament = async (req, res) => {
//     try {
//         await connectDB();

//         const {
//             name,
//             year,
//             description,
//             venue,
//             startDate,
//             endDate,
//             registrationOpensAt,
//             registrationClosesAt,
//             status,
//         } = req.body;

//         if (!name?.trim() || !year) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Tournament name and year are required.",
//             });
//         }

//         const tournament = await Tournament.create({
//             name: name.trim(),
//             year: Number(year),
//             description,
//             venue,
//             startDate,
//             endDate,
//             registrationOpensAt,
//             registrationClosesAt,
//             status: status || "upcoming",
//         });

//         return res.status(201).json({
//             success: true,
//             message: "Tournament created successfully.",
//             data: tournament,
//         });
//     } catch (error) {
//         console.error("Create tournament error:", error);
//         return res.status(500).json({
//             success: false,
//             message: error.message || "Failed to create tournament.",
//         });
//     }
// };

// // PUBLIC: REGISTER A PLAYER FOR A TOURNAMENT
// exports.registerTournamentPlayer = async (req, res) => {
//     try {
//         await connectDB();

//         const {
//             name,
//             email,
//             phone,
//             city,
//             role,
//             jerseyNumber,
//         } = req.body;

//         const tournament = await Event.findOne({
//             _id: req.params.id,
//             eventType: "tournament",
//         });
//         if (!tournament) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Tournament not found.",
//             });
//         }

//         if (tournament.registrationStatus !== "open") {
//             return res.status(400).json({
//                 success: false,
//                 message: "Tournament registration is closed.",
//             });
//         }

//         if (
//             !name?.trim() ||
//             !email?.trim() ||
//             !phone?.trim() ||
//             !city?.trim() ||
//             !role?.trim() ||
//             jerseyNumber === undefined
//         ) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Please provide all required player details.",
//             });
//         }

//         const normalizedEmail = email.trim().toLowerCase();
//         const normalizedPhone = phone.trim();

//         // Reuse an existing player profile if one already exists.
//         let player = await Player.findOne({
//             $or: [
//                 { email: normalizedEmail },
//                 { phone: normalizedPhone },
//             ],
//         });

//         if (!player) {
//             player = await Player.create({
//                 name: name.trim(),
//                 email: normalizedEmail,
//                 phone: normalizedPhone,
//                 city: city.trim(),
//                 role: role.trim(),
//                 jerseyNumber: Number(jerseyNumber),
//                 status: "Pending",
//             });
//         }

//         const alreadyRegistered = tournament.playerRegistrations.some(
//             (registration) =>
//                 registration.player.toString() === player._id.toString()
//         );

//         if (alreadyRegistered) {
//             return res.status(409).json({
//                 success: false,
//                 message: "This player is already registered for this tournament.",
//             });
//         }

//         tournament.playerRegistrations.push({
//             player: player._id,
//             status: "Pending",
//         });

//         await tournament.save();

//         return res.status(201).json({
//             success: true,
//             message: "Player registered for the tournament successfully.",
//             data: {
//                 playerId: player._id,
//                 tournamentId: tournament._id,
//                 playerName: player.name,
//                 registrationStatus: "Pending",
//             },
//         });
//     } catch (error) {
//         console.error("Tournament player registration error:", error);

//         if (error.code === 11000) {
//             return res.status(409).json({
//                 success: false,
//                 message: "This email or phone number is already registered.",
//             });
//         }

//         return res.status(500).json({
//             success: false,
//             message: error.message || "Failed to register player.",
//         });
//     }
// };

// // PUBLIC: REGISTER A TEAM FOR A TOURNAMENT
// exports.registerTournamentTeam = async (req, res) => {
//     try {
//         await connectDB();

//         const {
//             teamName,
//             captainName,
//             captainEmail,
//             captainPhone,
//             playerIds = [],
//         } = req.body;

//         const tournament = await Tournament.findById(req.params.id);

//         if (!tournament) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Tournament not found.",
//             });
//         }

//         if (tournament.status !== "registration-open") {
//             return res.status(400).json({
//                 success: false,
//                 message: "Team registration is not currently open.",
//             });
//         }

//         if (
//             !teamName?.trim() ||
//             !captainName?.trim() ||
//             !captainEmail?.trim() ||
//             !captainPhone?.trim()
//         ) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Team name and captain contact details are required.",
//             });
//         }

//         const duplicateTeam = tournament.teamRegistrations.some(
//             (team) =>
//                 team.teamName.toLowerCase() === teamName.trim().toLowerCase()
//         );

//         if (duplicateTeam) {
//             return res.status(409).json({
//                 success: false,
//                 message: "This team is already registered for the tournament.",
//             });
//         }

//         if (!Array.isArray(playerIds)) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Player IDs must be provided as an array.",
//             });
//         }

//         if (playerIds.length) {
//             const foundPlayers = await Player.countDocuments({
//                 _id: { $in: playerIds },
//             });

//             if (foundPlayers !== playerIds.length) {
//                 return res.status(400).json({
//                     success: false,
//                     message: "One or more selected players could not be found.",
//                 });
//             }
//         }

//         tournament.teamRegistrations.push({
//             teamName: teamName.trim(),
//             captainName: captainName.trim(),
//             captainEmail: captainEmail.trim().toLowerCase(),
//             captainPhone: captainPhone.trim(),
//             players: playerIds,
//             status: "Pending",
//         });

//         await tournament.save();

//         return res.status(201).json({
//             success: true,
//             message: "Team registered successfully.",
//         });
//     } catch (error) {
//         console.error("Tournament team registration error:", error);
//         return res.status(500).json({
//             success: false,
//             message: error.message || "Failed to register team.",
//         });
//     }
// };


// exports.updateTournamentStatus = async (req, res) => {
//     try {
//         await connectDB();

//         const allowedStatuses = [
//             "upcoming",
//             "registration-open",
//             "registration-closed",
//             "completed",
//             "cancelled",
//         ];

//         const { status } = req.body;

//         if (!allowedStatuses.includes(status)) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid tournament status.",
//             });
//         }

//         const tournament = await Tournament.findByIdAndUpdate(
//             req.params.id,
//             { status },
//             { new: true, runValidators: true }
//         );

//         if (!tournament) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Tournament not found.",
//             });
//         }

//         return res.json({
//             success: true,
//             message: "Tournament status updated.",
//             data: tournament,
//         });
//     } catch (error) {
//         console.error("Update tournament status error:", error);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to update tournament status.",
//         });
//     }
// };


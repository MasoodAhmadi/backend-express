const mongoose = require("mongoose");
const connectDB = require("../lib/db");
const Event = require("../models/Event");

const PUBLIC_PLAYER_FIELDS =
    "name jerseyNumber city role photo age battingStyle bowlingStyle matches runs wickets centuries description status";

// GET ALL EVENTS
exports.getEvents = async (req, res) => {
    try {
        await connectDB();

        const events = await Event.find()
            .populate("organizer", "name email")
            .sort({ date: 1 });

        return res.json(events);
    } catch (err) {
        console.error("Get events error:", err);
        return res.status(500).json({ message: err.message });
    }
};

// GET EVENT BY ID
exports.getEventById = async (req, res) => {
    try {
        await connectDB();

        const event = await Event.findById(req.params.id)
            .populate("organizer", "name email");

        if (!event) {
            return res.status(404).json({
                message: "Event not found",
            });
        }

        return res.json(event);
    } catch (err) {
        console.error("Get event by ID error:", err);
        return res.status(400).json({ message: err.message });
    }
};

// CREATE EVENT
exports.createEvent = async (req, res) => {
    try {
        await connectDB();

        const event = await Event.create({
            ...req.body,
            organizer: req.user?._id || null,
        });

        return res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: event,
        });
    } catch (err) {
        console.error("Create event error:", err);
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }
};

// UPDATE EVENT
exports.updateEvent = async (req, res) => {
    try {
        await connectDB();

        const event = await Event.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!event) {
            return res.status(404).json({
                message: "Event not found",
            });
        }

        return res.json(event);
    } catch (err) {
        console.error("Update event error:", err);
        return res.status(400).json({ message: err.message });
    }
};

// DELETE EVENT
exports.deleteEvent = async (req, res) => {
    try {
        await connectDB();

        const event = await Event.findByIdAndDelete(req.params.id);

        if (!event) {
            return res.status(404).json({
                message: "Event not found",
            });
        }

        return res.json({
            message: "Event deleted successfully",
        });
    } catch (err) {
        console.error("Delete event error:", err);
        return res.status(500).json({ message: err.message });
    }
};

// GET CURRENT TOURNAMENTS
exports.getCurrentTournaments = async (req, res) => {
    try {
        await connectDB();

        const now = new Date();

        const events = await Event.find({
            eventType: "tournament",
            registrationStatus: "open",
            status: { $in: ["upcoming", "ongoing"] },
            registrationOpensAt: { $lte: now },
            registrationClosesAt: { $gte: now },
        })
            .sort({ year: -1, date: 1 })
            .lean();

        // Hide private contact information
        events.forEach((event) => {
            event.playerRegistrations?.forEach((player) => {
                delete player.email;
                delete player.phone;
            });

            event.teamRegistrations?.forEach((team) => {
                delete team.captainEmail;
                delete team.captainPhone;
            });
        });

        return res.status(200).json({
            success: true,
            data: events,
        });

    } catch (error) {
        console.error("Current tournaments error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// GET PAST TOURNAMENTS
exports.getPastTournaments = async (req, res) => {
    try {
        await connectDB();

        const events = await Event.find({
            eventType: "tournament",
            status: "completed",
        })
            .sort({ year: -1, date: -1 })
            .lean();

        events.forEach((event) => {
            event.playerRegistrations?.forEach((player) => {
                delete player.email;
                delete player.phone;
            });

            event.teamRegistrations?.forEach((team) => {
                delete team.captainEmail;
                delete team.captainPhone;
            });
        });

        return res.status(200).json({
            success: true,
            data: events,
        });

    } catch (error) {
        console.error("Past tournaments error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

exports.registerEventPlayer = async (req, res) => {
    try {
        await connectDB();

        const { id } = req.params;
        const {
            name,
            email,
            phone,
            city,
            role,
            jerseyNumber,
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid tournament ID",
            });
        }

        if (!name || !email || !phone || !city || !role) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required player details",
            });
        }

        const event = await Event.findById(id);

        if (!event || event.eventType !== "tournament") {
            return res.status(404).json({
                success: false,
                message: "Tournament not found",
            });
        }

        if (
            event.status === "completed" ||
            event.status === "cancelled" ||
            event.registrationStatus !== "open"
        ) {
            return res.status(400).json({
                success: false,
                message: "Tournament registration is closed",
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const alreadyRegistered = event.playerRegistrations.some(
            (player) => player.email === normalizedEmail
        );

        if (alreadyRegistered) {
            return res.status(409).json({
                success: false,
                message: "This player is already registered for this tournament",
            });
        }

        event.playerRegistrations.push({
            name,
            email: normalizedEmail,
            phone,
            city,
            role,
            jerseyNumber,
            status: "Pending",
        });

        await event.save();

        return res.status(201).json({
            success: true,
            message: "Player registered successfully",
            data: event.playerRegistrations[
                event.playerRegistrations.length - 1
            ],
        });

    } catch (error) {
        console.error("Player registration error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

exports.registerEventTeam = async (req, res) => {
    try {
        await connectDB();

        const {
            teamName,
            captainName,
            captainEmail,
            captainPhone,
            players = [],
        } = req.body;

        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Tournament not found.",
            });
        }

        if (event.eventType !== "tournament") {
            return res.status(400).json({
                success: false,
                message: "This event is not a tournament.",
            });
        }

        if (
            event.registrationStatus !== "open" ||
            ["completed", "cancelled"].includes(event.status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Team registration is not currently open.",
            });
        }

        if (
            !teamName?.trim() ||
            !captainName?.trim() ||
            !captainEmail?.trim() ||
            !captainPhone?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Team name and captain contact details are required.",
            });
        }

        if (!Array.isArray(players)) {
            return res.status(400).json({
                success: false,
                message: "Players must be provided as an array.",
            });
        }

        const duplicateTeam = event.teamRegistrations.some(
            (team) =>
                team.teamName.toLowerCase() ===
                teamName.trim().toLowerCase()
        );

        if (duplicateTeam) {
            return res.status(409).json({
                success: false,
                message: "This team is already registered for the tournament.",
            });
        }

        event.teamRegistrations.push({
            teamName: teamName.trim(),
            captainName: captainName.trim(),
            captainEmail: captainEmail.trim().toLowerCase(),
            captainPhone: captainPhone.trim(),
            players: players.map((player) => ({
                name: player.name?.trim(),
                role: player.role,
                jerseyNumber: player.jerseyNumber ?? null,
            })),
            status: "Pending",
        });

        await event.save();

        const registeredTeam =
            event.teamRegistrations[event.teamRegistrations.length - 1];

        return res.status(201).json({
            success: true,
            message: "Team registered successfully.",
            data: registeredTeam,
        });

    } catch (error) {
        console.error("Event team registration error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to register team.",
        });
    }
};

exports.updateTournamentStatus = async (req, res) => {
    try {
        await connectDB();

        const { status, registrationStatus } = req.body;

        const allowedStatuses = [
            "upcoming",
            "ongoing",
            "completed",
            "cancelled",
        ];

        const allowedRegistrationStatuses = [
            "open",
            "closed",
        ];

        const updates = {};

        if (status !== undefined) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid event status.",
                });
            }

            updates.status = status;
        }

        if (registrationStatus !== undefined) {
            if (!allowedRegistrationStatuses.includes(registrationStatus)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid registration status.",
                });
            }

            updates.registrationStatus = registrationStatus;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide a status to update.",
            });
        }

        const event = await Event.findOneAndUpdate(
            {
                _id: req.params.id,
                eventType: "tournament",
            },
            updates,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Tournament not found.",
            });
        }

        return res.json({
            success: true,
            message: "Tournament status updated successfully.",
            data: event,
        });

    } catch (error) {
        console.error("Update tournament status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update tournament status.",
        });
    }
};
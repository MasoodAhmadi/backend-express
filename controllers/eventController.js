
const connectDB = require("../lib/db");
const Event = require("../models/Event");
const cloudinary = require("../config/cloudinary");

// Fields available to public visitors.
// Email and phone are deliberately excluded.
const PUBLIC_PLAYER_FIELDS =
    "name jerseyNumber city role photo status registeredAt";
// SANITIZE PUBLIC TOURNAMENT DATA
const sanitizePublicPlayers = (events) => {
    return events.map((event) => {
        event.playerRegistrations = (event.playerRegistrations || []).map(
            (player) => {
                const publicPlayer = {};

                PUBLIC_PLAYER_FIELDS.split(" ").forEach((field) => {
                    if (player[field] !== undefined) {
                        publicPlayer[field] = player[field];
                    }
                });

                return publicPlayer;
            }
        );

        event.teamRegistrations = (event.teamRegistrations || []).map(
            (team) => {
                const publicTeam = { ...team };

                delete publicTeam.captainEmail;
                delete publicTeam.captainPhone;

                return publicTeam;
            }
        );

        return event;
    });
};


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

        return res.status(500).json({
            message: err.message,
        });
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

        return res.status(400).json({
            message: err.message,
        });
    }
};


// CREATE EVENT
exports.createEvent = async (req, res) => {
    try {
        await connectDB();

        const eventData = {
            ...req.body,
            organizer: req.user?._id || null,
        };

        if (eventData.registrationStatus === "closed") {
            eventData.status = "completed";
        } else {
            eventData.status = "upcoming";
        }

        const event = await Event.create(eventData);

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

        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found",
            });
        }

        Object.assign(event, req.body);

        if (event.registrationStatus === "closed") {
            event.status = "completed";
        } else if (event.status === "completed") {
            event.status = "upcoming";
        }

        await event.save();

        return res.json({
            success: true,
            message: "Event updated successfully",
            data: event,
        });
    } catch (err) {
        console.error("Update event error:", err);

        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }
};


// DELETE EVENT
exports.deleteEvent = async (req, res) => {
    try {
        await connectDB();

        const event = await Event.findByIdAndDelete(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found",
            });
        }

        return res.json({
            message: "Event deleted successfully",
        });
    } catch (err) {
        console.error("Delete event error:", err);

        return res.status(500).json({
            message: err.message,
        });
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

        const publicEvents = sanitizePublicPlayers(events);

        return res.status(200).json({
            success: true,
            data: publicEvents,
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

        const publicEvents = sanitizePublicPlayers(events);

        return res.status(200).json({
            success: true,
            data: publicEvents,
        });
    } catch (error) {
        console.error("Past tournaments error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// REGISTER TOURNAMENT PLAYER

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
            photo = "",
            photoPublicId = "",
        } = req.body;

        // Validate required fields.
        if (
            !name?.trim() ||
            !email?.trim() ||
            !phone?.trim() ||
            !city?.trim() ||
            !role?.trim() ||
            jerseyNumber === undefined ||
            jerseyNumber === null ||
            jerseyNumber === ""
        ) {
            return res.status(400).json({
                success: false,
                message: "All six registration fields are required.",
            });
        }

        // Validate player role.
        const validRoles = [
            "Batter",
            "Bowler",
            "All-rounder",
            "Wicketkeeper",
        ];

        if (!validRoles.includes(role.trim())) {
            return res.status(400).json({
                success: false,
                message: "Invalid player role.",
            });
        }

        // Validate jersey number.
        const jersey = Number(jerseyNumber);

        if (!Number.isInteger(jersey) || jersey < 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid jersey number.",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedPhone = phone.trim();

        // Find tournament.
        const event = await Event.findById(id);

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

        // Check registration status.
        const now = new Date();

        if (
            event.registrationStatus !== "open" ||
            ["completed", "cancelled"].includes(event.status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Player registration is not currently open.",
            });
        }

        if (
            (event.registrationOpensAt &&
                now < new Date(event.registrationOpensAt)) ||
            (event.registrationClosesAt &&
                now > new Date(event.registrationClosesAt))
        ) {
            return res.status(400).json({
                success: false,
                message: "Player registration is outside the registration period.",
            });
        }

        // Check duplicate email or phone in this tournament.
        const existingRegistration = event.playerRegistrations.find(
            (player) =>
                player.email?.toLowerCase() === normalizedEmail ||
                player.phone === normalizedPhone
        );

        if (existingRegistration) {
            return res.status(409).json({
                success: false,
                message: "This email or phone number is already registered for this tournament.",
            });
        }

        // Save player registration.
        event.playerRegistrations.push({
            name: name.trim(),
            email: normalizedEmail,
            phone: normalizedPhone,
            city: city.trim(),
            role: role.trim(),
            jerseyNumber: jersey,
            photo: photo || "",
            photoPublicId: photoPublicId || "",
            status: "Pending",
        });

        await event.save();

        const registration =
            event.playerRegistrations[
            event.playerRegistrations.length - 1
            ];

        return res.status(201).json({
            success: true,
            message: "Registration submitted successfully. Waiting for approval.",
            data: registration,
        });

    } catch (error) {
        console.error("TOURNAMENT PLAYER REGISTRATION ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email or phone number already exists.",
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Player registration validation failed.",
                errors: Object.fromEntries(
                    Object.entries(error.errors).map(([key, value]) => [
                        key,
                        value.message,
                    ])
                ),
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to register tournament player.",
        });
    }
};



// REGISTER TOURNAMENT TEAM
exports.registerEventTeam = async (req, res) => {
    try {
        await connectDB();

        const {
            teamName,
            captainName,
            captainEmail,
            captainPhone,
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

        const duplicateTeam = event.teamRegistrations.some(
            (team) =>
                team.teamName.toLowerCase() ===
                teamName.trim().toLowerCase()
        );

        if (duplicateTeam) {
            return res.status(409).json({
                success: false,
                message: "This team is already registered.",
            });
        }

        event.teamRegistrations.push({
            teamName: teamName.trim(),
            captainName: captainName.trim(),
            captainEmail: captainEmail.trim().toLowerCase(),
            captainPhone: captainPhone.trim(),
            status: "Pending",
        });

        await event.save();

        return res.status(201).json({
            success: true,
            message: "Team registered successfully.",
            data: event.teamRegistrations[
                event.teamRegistrations.length - 1
            ],
        });
    } catch (error) {
        console.error("Event team registration error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to register team.",
        });
    }
};


// UPDATE TOURNAMENT TEAM
exports.updateEventTeam = async (req, res) => {
    try {
        await connectDB();

        const {
            teamName,
            captainName,
            captainEmail,
            captainPhone,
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

        const team = event.teamRegistrations.id(req.params.teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found.",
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
                message: "All team and captain fields are required.",
            });
        }

        const duplicateTeam = event.teamRegistrations.some(
            (item) =>
                item._id.toString() !== req.params.teamId &&
                item.teamName.toLowerCase() === teamName.trim().toLowerCase()
        );

        if (duplicateTeam) {
            return res.status(409).json({
                success: false,
                message: "Another team already has this name.",
            });
        }

        team.teamName = teamName.trim();
        team.captainName = captainName.trim();
        team.captainEmail = captainEmail.trim().toLowerCase();
        team.captainPhone = captainPhone.trim();

        await event.save();

        return res.status(200).json({
            success: true,
            message: "Team updated successfully.",
            data: team,
        });
    } catch (error) {
        console.error("Update team error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to update team.",
        });
    }
};


// DELETE TOURNAMENT TEAM
exports.deleteEventTeam = async (req, res) => {
    try {
        await connectDB();

        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Tournament not found.",
            });
        }

        const team = event.teamRegistrations.id(req.params.teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found.",
            });
        }

        team.deleteOne();

        await event.save();

        return res.status(200).json({
            success: true,
            message: "Team deleted successfully.",
        });
    } catch (error) {
        console.error("Delete team error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to delete team.",
        });
    }
};


// UPDATE TOURNAMENT STATUS
exports.updateTournamentStatus = async (req, res) => {
    try {
        await connectDB();

        const { registrationStatus } = req.body;

        if (!["open", "closed"].includes(registrationStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration status.",
            });
        }

        const updates = {
            registrationStatus,
            status:
                registrationStatus === "closed"
                    ? "completed"
                    : "upcoming",
        };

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
            message: "Tournament registration status updated successfully.",
            data: event,
        });
    } catch (error) {
        console.error("Update tournament status error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// UPDATE TEAM STATUS
exports.updateEventTeamStatus = async (req, res) => {
    try {
        await connectDB();

        const { id, teamId } = req.params;
        const { status } = req.body;

        const allowedStatuses = ["Pending", "Approved", "Rejected"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team status.",
            });
        }

        const event = await Event.findById(id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Tournament not found.",
            });
        }

        const team = event.teamRegistrations.id(teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found.",
            });
        }

        team.status = status;

        await event.save();

        return res.status(200).json({
            success: true,
            message: `Team ${status.toLowerCase()} successfully.`,
            data: team,
        });
    } catch (error) {
        console.error("Update team status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update team status.",
        });
    }
};



// UPDATE TOURNAMENT PLAYER
exports.updateEventPlayer = async (req, res) => {
    try {
        await connectDB();

        const { id, playerId } = req.params;
        const {
            name,
            email,
            phone,
            city,
            role,
            jerseyNumber,
            photo,
            photoPublicId,
        } = req.body;

        const event = await Event.findById(id);

        if (!event || event.eventType !== "tournament") {
            return res.status(404).json({
                success: false,
                message: "Tournament not found.",
            });
        }

        const player = event.playerRegistrations.id(playerId);

        if (!player) {
            return res.status(404).json({
                success: false,
                message: "Player registration not found.",
            });
        }

        const validRoles = [
            "Batter",
            "Bowler",
            "All-rounder",
            "Wicketkeeper",
        ];

        // Validate and normalize fields supplied in the PATCH request.
        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Player name is required.",
                });
            }
            player.name = name.trim();
        }

        if (email !== undefined) {
            if (!email.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Email is required.",
                });
            }
            player.email = email.trim().toLowerCase();
        }

        if (phone !== undefined) {
            if (!phone.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Phone number is required.",
                });
            }
            player.phone = phone.trim();
        }

        if (city !== undefined) {
            if (!city.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "City is required.",
                });
            }
            player.city = city.trim();
        }

        if (role !== undefined) {
            if (!validRoles.includes(role.trim())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid player role.",
                });
            }
            player.role = role.trim();
        }

        if (jerseyNumber !== undefined) {
            const jersey = Number(jerseyNumber);

            if (!Number.isInteger(jersey) || jersey < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid jersey number.",
                });
            }

            player.jerseyNumber = jersey;
        }

        // These are Cloudinary values, not uploaded files.
        if (photo !== undefined) {
            player.photo = photo;
        }

        if (photoPublicId !== undefined) {
            player.photoPublicId = photoPublicId;
        }

        // Prevent another registration in this tournament using the same
        // email or phone number.
        const duplicatePlayer = event.playerRegistrations.find(
            (item) =>
                item._id.toString() !== playerId &&
                (
                    (player.email &&
                        item.email?.toLowerCase() === player.email.toLowerCase()) ||
                    (player.phone && item.phone === player.phone)
                )
        );

        if (duplicatePlayer) {
            return res.status(409).json({
                success: false,
                message: "Another player in this tournament already uses that email or phone number.",
            });
        }

        await event.save();

        return res.status(200).json({
            success: true,
            message: "Player registration updated successfully.",
            data: player,
        });
    } catch (error) {
        console.error("Update tournament player error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to update player registration.",
        });
    }
};


// DELETE TOURNAMENT PLAYER
exports.deleteEventPlayer = async (req, res) => {
    try {
        await connectDB();

        const { id, playerId } = req.params;

        const event = await Event.findById(id);

        if (!event || event.eventType !== "tournament") {
            return res.status(404).json({
                success: false,
                message: "Tournament not found.",
            });
        }

        const player = event.playerRegistrations.id(playerId);

        if (!player) {
            return res.status(404).json({
                success: false,
                message: "Player registration not found.",
            });
        }

        player.deleteOne();

        await event.save();

        return res.status(200).json({
            success: true,
            message: "Player registration deleted successfully.",
        });
    } catch (error) {
        console.error("Delete tournament player error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to delete player registration.",
        });
    }
};


// UPDATE TOURNAMENT PLAYER STATUS
exports.updateEventPlayerStatus = async (req, res) => {
    try {
        await connectDB();

        const { id, playerId } = req.params;
        const { status } = req.body;

        const allowedStatuses = ["Pending", "Approved", "Rejected"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid player status.",
            });
        }

        const event = await Event.findById(id);

        if (!event || event.eventType !== "tournament") {
            return res.status(404).json({
                success: false,
                message: "Tournament not found.",
            });
        }

        const player = event.playerRegistrations.id(playerId);

        if (!player) {
            return res.status(404).json({
                success: false,
                message: "Player registration not found.",
            });
        }

        player.status = status;

        await event.save();

        return res.status(200).json({
            success: true,
            message: `Player ${status.toLowerCase()} successfully.`,
            data: player,
        });
    } catch (error) {
        console.error("Update tournament player status error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to update player status.",
        });
    }
};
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
            .populate("playerRegistrations.player", PUBLIC_PLAYER_FIELDS)
            .populate("teamRegistrations.players", PUBLIC_PLAYER_FIELDS)
            .sort({ year: -1, date: 1 })
            .lean();

        events.forEach((event) => {
            event.teamRegistrations?.forEach((team) => {
                delete team.captainEmail;
                delete team.captainPhone;
            });
        });

        return res.status(200).json({
            success: true,
            data: events,
        });
    } catch (err) {
        console.error("Current tournaments error:", err);
        return res.status(500).json({
            success: false,
            message: err.message,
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
            .populate("playerRegistrations.player", PUBLIC_PLAYER_FIELDS)
            .populate("teamRegistrations.players", PUBLIC_PLAYER_FIELDS)
            .sort({ year: -1, date: -1 })
            .lean();

        events.forEach((event) => {
            event.teamRegistrations?.forEach((team) => {
                delete team.captainEmail;
                delete team.captainPhone;
            });
        });

        return res.status(200).json({
            success: true,
            data: events,
        });
    } catch (err) {
        console.error("Past tournaments error:", err);
        return res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};
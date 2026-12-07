const connectDB = require("../lib/db");
const Event = require("../models/Event");

// Public: Get all events
exports.getEvents = async (req, res) => {
    try {
        await connectDB();
        const events = await Event.find()
            .populate("organizer", "name email")
            .sort({ date: 1 });

        res.json(events);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


// Get one event by ID
exports.getEventById = async (req, res) => {
    try {
        await connectDB();

        const event = await Event.findById(req.params.id)
            .populate("organizer", "name email");

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        res.json(event);

    } catch (err) {
        res.status(400).json({
            message: err.message
        });
    }
};
// Admin: Create event

// Admin: Create event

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



// Admin: Update event
exports.updateEvent = async (req, res) => {
    try {
        await connectDB();

        const event = await Event.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!event) {
            return res.status(404).json({ message: "Event not found" });
        }

        res.json(event);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

// Admin: Delete event
exports.deleteEvent = async (req, res) => {
    try {
        await connectDB();

        const event = await Event.findByIdAndDelete(req.params.id);
        if (!event) {
            return res.status(404).json({ message: "Event not found" });
        }

        res.json({ message: "Event deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



const connectDB = require("../lib/db");
const Event = require("../models/Event");

const PUBLIC_PLAYER_FIELDS =
    "name jerseyNumber city role photo age battingStyle bowlingStyle matches runs wickets centuries description status";

// GET CURRENT TOURNAMENTS ACCEPTING REGISTRATIONS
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

        // Remove private captain contact details from public responses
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

    } catch (error) {
        console.error("Current tournaments error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// GET COMPLETED TOURNAMENTS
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

    } catch (error) {
        console.error("Past tournaments error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

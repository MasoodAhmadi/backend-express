const connectDB = require("../lib/db");
const Match = require("../models/Match");

// CREATE MATCH

exports.createMatch = async (req, res) => {
    try {
        await connectDB();

        console.log("Create match request received");
        console.log("Authenticated user:", req.user);
        console.log("Match data:", req.body);

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Match data is missing.",
            });
        }

        const match = await Match.create(req.body);

        return res.status(201).json({
            success: true,
            message: "Match created successfully",
            data: match,
        });
    } catch (error) {
        console.error("Create match error:", error);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Match validation failed.",
                error: error.message,
            });
        }

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid match data.",
                error: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create match",
            error: error.message,
        });
    }
};


// GET ALL MATCHES
exports.getAllMatches = async (req, res) => {
    try {
        await connectDB();

        const matches = await Match.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            count: matches.length,
            data: matches,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch matches",
            error: error.message,
        });
    }
};

// GET SINGLE MATCH
exports.getSingleMatch = async (req, res) => {
    try {
        await connectDB();

        const match = await Match.findById(req.params.id);

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found",
            });
        }

        res.status(200).json({
            success: true,
            data: match,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch match",
            error: error.message,
        });
    }
};

// UPDATE MATCH
exports.updateMatch = async (req, res) => {
    try {
        await connectDB();

        const updatedMatch = await Match.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!updatedMatch) {
            return res.status(404).json({
                success: false,
                message: "Match not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Match updated successfully",
            data: updatedMatch,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update match",
            error: error.message,
        });
    }
};

// DELETE MATCH
exports.deleteMatch = async (req, res) => {
    try {
        await connectDB();

        const deletedMatch = await Match.findByIdAndDelete(
            req.params.id
        );

        if (!deletedMatch) {
            return res.status(404).json({
                success: false,
                message: "Match not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Match deleted successfully",
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete match",
            error: error.message,
        });
    }
};
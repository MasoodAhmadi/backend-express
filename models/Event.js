
const mongoose = require("mongoose");

// Player registration for cricket tournaments
const playerRegistrationSchema = new mongoose.Schema({
    player: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Player",
        required: true,
    },
    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending",
    },
    registeredAt: {
        type: Date,
        default: Date.now,
    },
});

// Team registration for cricket tournaments
const teamRegistrationSchema = new mongoose.Schema({
    teamName: {
        type: String,
        required: true,
        trim: true,
    },
    captainName: {
        type: String,
        required: true,
        trim: true,
    },
    captainEmail: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
    captainPhone: {
        type: String,
        required: true,
        trim: true,
    },
    players: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Player",
    }],
    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending",
    },
    registeredAt: {
        type: Date,
        default: Date.now,
    },
});

const eventSchema = new mongoose.Schema(
    {
        // Common event information
        title: {
            type: String,
            required: [true, "Event title is required"],
            trim: true,
        },
        description: {
            type: String,
            required: [true, "Event description is required"],
        },
        date: {
            type: Date,
            required: [true, "Event date is required"],
        },
        endDate: {
            type: Date,
        },
        startTime: {
            type: String,
            required: [true, "Start time is required"],
        },
        endTime: {
            type: String,
            required: [true, "End time is required"],
        },
        location: {
            name: {
                type: String,
                required: [true, "Location name is required"],
            },
            address: {
                type: String,
                required: [true, "Address is required"],
            },
            city: {
                type: String,
                required: [true, "City is required"],
                default: "Tampere",
            },
        },
        organizer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false,
            default: null,
        },
        maxParticipants: {
            type: Number,
            default: 22,
        },
        participants: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        }],
        status: {
            type: String,
            enum: ["upcoming", "ongoing", "completed", "cancelled"],
            default: "upcoming",
            index: true,
        },
        eventType: {
            type: String,
            enum: ["match", "training", "tournament", "meeting"],
            default: "match",
            index: true,
        },
        image: String,
        isPublic: {
            type: Boolean,
            default: true,
        },

        // Tournament-specific information
        year: {
            type: Number,
        },
        registrationOpensAt: {
            type: Date,
        },
        registrationClosesAt: {
            type: Date,
        },
        registrationStatus: {
            type: String,
            enum: ["open", "closed"],
            default: "closed",
        },

        playerRegistrations: [playerRegistrationSchema],
        teamRegistrations: [teamRegistrationSchema],
    },
    {
        timestamps: true,
    }
);

// Helpful indexes for tournament and event queries
eventSchema.index({ eventType: 1, status: 1, date: -1 });
eventSchema.index({ eventType: 1, year: -1 });

module.exports =
    mongoose.models.Event || mongoose.model("Event", eventSchema);

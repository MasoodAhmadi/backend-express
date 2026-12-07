
const mongoose = require("mongoose");

// INDIVIDUAL PLAYER REGISTRATION
const playerRegistrationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
    phone: {
        type: String,
        required: true,
        trim: true,
    },
    city: {
        type: String,
        required: true,
        trim: true,
    },
    role: {
        type: String,
        enum: ["Batter", "Bowler", "All-rounder", "Wicketkeeper"],
        required: true,
    },
    jerseyNumber: {
        type: Number,
        default: null,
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

// TEAM PLAYER INFORMATION
const teamPlayerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    role: {
        type: String,
        enum: ["Batter", "Bowler", "All-rounder", "Wicketkeeper"],
    },
    jerseyNumber: {
        type: Number,
        default: null,
    },
}, { _id: false });

// TEAM REGISTRATION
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
    players: {
        type: [teamPlayerSchema],
        default: [],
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

// MAIN EVENT MODEL
const eventSchema = new mongoose.Schema({
    // GENERAL EVENT INFORMATION
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
    },

    date: {
        type: Date,
        required: true,
    },
    endDate: {
        type: Date,
    },

    startTime: {
        type: String,
        required: true,
    },
    endTime: {
        type: String,
        required: true,
    },

    location: {
        name: {
            type: String,
            required: true,
        },
        address: {
            type: String,
            required: true,
        },
        city: {
            type: String,
            required: true,
            default: "Kabul",
        },
    },

    // ORGANIZER
    organizer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: false,
        default: null,
    },

    // GENERAL EVENT SETTINGS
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
    },

    eventType: {
        type: String,
        enum: ["match", "training", "tournament", "meeting"],
        default: "match",
    },

    image: {
        type: String,
        default: "",
    },

    isPublic: {
        type: Boolean,
        default: true,
    },

    // TOURNAMENT INFORMATION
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

    // EMBEDDED INDIVIDUAL PLAYER REGISTRATIONS
    playerRegistrations: {
        type: [playerRegistrationSchema],
        default: [],
    },

    // EMBEDDED TEAM REGISTRATIONS
    teamRegistrations: {
        type: [teamRegistrationSchema],
        default: [],
    },

}, {
    timestamps: true,
});

// INDEXES
eventSchema.index({ eventType: 1, status: 1, date: -1 });
eventSchema.index({ eventType: 1, year: -1 });

// EXPORT MODEL
module.exports =
    mongoose.models.Event ||
    mongoose.model("Event", eventSchema);

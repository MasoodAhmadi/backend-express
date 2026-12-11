
// const mongoose = require("mongoose");

// const playerRegistrationSchema = new mongoose.Schema({
//     player: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: "Player",
//         required: true,
//     },
//     status: {
//         type: String,
//         enum: ["Pending", "Approved", "Rejected"],
//         default: "Pending",
//     },
//     registeredAt: {
//         type: Date,
//         default: Date.now,
//     },
// });

// const teamRegistrationSchema = new mongoose.Schema({
//     teamName: {
//         type: String,
//         required: true,
//         trim: true,
//     },
//     captainName: {
//         type: String,
//         required: true,
//         trim: true,
//     },
//     captainEmail: {
//         type: String,
//         required: true,
//         lowercase: true,
//         trim: true,
//     },
//     captainPhone: {
//         type: String,
//         required: true,
//         trim: true,
//     },
//     players: [{
//         type: mongoose.Schema.Types.ObjectId,
//         ref: "Player",
//     }],
//     status: {
//         type: String,
//         enum: ["Pending", "Approved", "Rejected"],
//         default: "Pending",
//     },
//     registeredAt: {
//         type: Date,
//         default: Date.now,
//     },
// });

// const tournamentSchema = new mongoose.Schema({
//     name: {
//         type: String,
//         required: true,
//         trim: true,
//     },
//     year: {
//         type: Number,
//         required: true,
//         index: true,
//     },
//     description: {
//         type: String,
//         default: "",
//     },
//     venue: {
//         type: String,
//         default: "",
//     },
//     startDate: Date,
//     endDate: Date,
//     registrationOpensAt: Date,
//     registrationClosesAt: Date,

//     status: {
//         type: String,
//         enum: [
//             "upcoming",
//             "registration-open",
//             "registration-closed",
//             "completed",
//             "cancelled",
//         ],
//         default: "upcoming",
//         index: true,
//     },

//     playerRegistrations: [playerRegistrationSchema],
//     teamRegistrations: [teamRegistrationSchema],

// }, {
//     timestamps: true,
// });

// tournamentSchema.index({ year: -1, createdAt: -1 });

// module.exports = mongoose.model("Tournament", tournamentSchema);

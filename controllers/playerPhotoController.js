
// const mongoose = require("mongoose");
// const { Readable } = require("stream");

// const connectDB = require("../lib/db");
// const Event = require("../models/Event");

// // Adjust this path if your Cloudinary configuration file
// // is stored somewhere other than config/cloudinary.js.
// const cloudinary = require("../config/cloudinary");

// const CLOUDINARY_FOLDER = "shpageeza";

// // Helper: validate MongoDB IDs
// const validId = (id) => mongoose.Types.ObjectId.isValid(id);

// // Helper: upload an image buffer directly to Cloudinary
// const uploadToCloudinary = (buffer, registrationId) => {
//     return new Promise((resolve, reject) => {
//         const uploadStream = cloudinary.uploader.upload_stream(
//             {
//                 folder: CLOUDINARY_FOLDER,
//                 public_id: `player-${registrationId}`,
//                 resource_type: "image",
//                 overwrite: true,
//                 invalidate: true,
//             },
//             (error, result) => {
//                 if (error) return reject(error);
//                 resolve(result);
//             }
//         );

//         Readable.from([buffer]).pipe(uploadStream);
//     });
// };

// // GET PLAYER PHOTOS
// exports.getPlayerPhotos = async (req, res) => {
//     try {
//         await connectDB();

//         const { id } = req.params;

//         if (!validId(id)) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid tournament ID.",
//             });
//         }

//         const event = await Event.findById(id).select("playerRegistrations");

//         if (!event) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Tournament not found.",
//             });
//         }

//         const registrationIds = new Set(
//             event.playerRegistrations.map((player) => player._id.toString())
//         );

//         const photos = {};

//         if (registrationIds.size > 0) {
//             let nextCursor;

//             do {
//                 const result = await cloudinary.api.resources({
//                     type: "upload",
//                     resource_type: "image",
//                     prefix: `${CLOUDINARY_FOLDER}/player-`,
//                     max_results: 500,
//                     ...(nextCursor && { next_cursor: nextCursor }),
//                 });

//                 for (const resource of result.resources || []) {
//                     const prefix = `${CLOUDINARY_FOLDER}/player-`;

//                     if (!resource.public_id.startsWith(prefix)) continue;

//                     const registrationId = resource.public_id.slice(prefix.length);

//                     if (registrationIds.has(registrationId)) {
//                         photos[registrationId] = resource.secure_url;
//                     }
//                 }

//                 nextCursor = result.next_cursor;
//             } while (nextCursor);
//         }

//         return res.status(200).json({
//             success: true,
//             photos,
//         });
//     } catch (error) {
//         console.error("Get player photos error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Unable to retrieve player photos.",
//         });
//     }
// };

// // UPLOAD OR REPLACE PLAYER PHOTO
// exports.uploadPlayerPhoto = async (req, res) => {
//     try {
//         await connectDB();

//         const { id, registrationId } = req.params;

//         if (!validId(id) || !validId(registrationId)) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid tournament or player registration ID.",
//             });
//         }

//         if (!req.file) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Please select a player photo.",
//             });
//         }

//         const event = await Event.findById(id);

//         if (!event) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Tournament not found.",
//             });
//         }

//         const player = event.playerRegistrations.id(registrationId);

//         if (!player) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Registered player not found.",
//             });
//         }

//         const result = await uploadToCloudinary(
//             req.file.buffer,
//             registrationId
//         );

//         return res.status(200).json({
//             success: true,
//             message: "Player photo uploaded successfully.",
//             data: {
//                 registrationId,
//                 photo: result.secure_url,
//                 publicId: result.public_id,
//             },
//         });
//     } catch (error) {
//         console.error("Upload player photo error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Unable to upload player photo.",
//         });
//     }
// };

// // DELETE PLAYER PHOTO
// exports.deletePlayerPhoto = async (req, res) => {
//     try {
//         await connectDB();

//         const { id, registrationId } = req.params;

//         if (!validId(id) || !validId(registrationId)) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid tournament or player registration ID.",
//             });
//         }

//         const event = await Event.findById(id);

//         if (!event) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Tournament not found.",
//             });
//         }

//         const player = event.playerRegistrations.id(registrationId);

//         if (!player) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Registered player not found.",
//             });
//         }

//         const publicId = `${CLOUDINARY_FOLDER}/player-${registrationId}`;

//         const result = await cloudinary.uploader.destroy(publicId, {
//             resource_type: "image",
//             invalidate: true,
//         });

//         if (result.result !== "ok" && result.result !== "not found") {
//             throw new Error("Cloudinary could not delete the photo.");
//         }

//         return res.status(200).json({
//             success: true,
//             message: "Player photo deleted successfully.",
//             registrationId,
//         });
//     } catch (error) {
//         console.error("Delete player photo error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Unable to delete player photo.",
//         });
//     }
// };

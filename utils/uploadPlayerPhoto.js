
const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");

const uploadPlayerPhoto = (buffer, registrationId) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "shpageeza",
                public_id: `player-${registrationId}`,
                overwrite: true,
                invalidate: true,
                resource_type: "image",
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        Readable.from(buffer).pipe(stream);
    });
};

module.exports = uploadPlayerPhoto;

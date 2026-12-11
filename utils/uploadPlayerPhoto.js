
const { Readable } = require("stream");
const { cloudinary_js_config } = require("../config/cloudinary");

const uploadPlayerPhoto = (buffer, registrationId) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary_js_config.uploader.upload_stream(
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

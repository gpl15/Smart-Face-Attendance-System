// Optional Cloudinary integration. Only active if CLOUDINARY_* env vars are set.
// Otherwise the app falls back to local disk storage under /uploads (see
// middleware/uploadMiddleware.js) -- fine for local dev, but won't persist
// on hosts with an ephemeral filesystem (Render, Railway free tiers, etc).
//
// To enable: npm install cloudinary, fill in the .env values, then point
// uploadMiddleware.js at this instead of the disk storage engine.

const isConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

let cloudinary = null;

if (isConfigured) {
  cloudinary = require('cloudinary').v2;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

module.exports = { cloudinary, isConfigured };

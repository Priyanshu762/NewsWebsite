// Cloudinary configuration placeholder
// We only accept URLs, not file uploads directly
// This file can be used if Cloudinary integration is needed in the future

const validateImageUrl = (url) => {
  const imageUrlRegex = /^https?:\/\/.+\.(jpg|jpeg|png|webp|gif|svg)$/i;
  return imageUrlRegex.test(url);
};

const validateVideoUrl = (url) => {
  const videoUrlRegex = /^https?:\/\/.+\.(mp4|webm|ogg)$/i;
  return videoUrlRegex.test(url);
};

module.exports = {
  validateImageUrl,
  validateVideoUrl
};

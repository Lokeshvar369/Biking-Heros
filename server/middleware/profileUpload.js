import multer from "multer";

const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];

const uploadProfileImage = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(new Error("Only JPEG, PNG and WebP images are allowed."));
    }

    cb(null, true);
  },
});

export default uploadProfileImage;

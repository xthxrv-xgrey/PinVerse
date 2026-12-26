import multer from 'multer';
import ApiError from '#core/errors/ApiError.js';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

export const uploadSingleImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) return cb(null, true);
    cb(new ApiError(400, 'Only JPG, PNG and WebP images are allowed'));
  },
}).single('image');

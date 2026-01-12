import multer from "multer";
import { BadRequestError } from "../errors/errors";
import { Messages } from "../utils/messages";

export const upload = multer({
    storage: multer.memoryStorage(),
    limits: { 
        fileSize: 2 * 1024 * 1024 // 2 MB
     },
    fileFilter: (req, file, cb) => {
        const allowed = ["image/jpeg", "image/png", "image/webp"];

        if (!allowed.includes(file.mimetype)) {
            // return cb(new BadRequestError(Messages.FILE_INVALID), false);
            throw new BadRequestError(Messages.FILE_INVALID)
        }

        cb(null, true);
    },
});
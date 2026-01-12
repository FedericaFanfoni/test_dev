import { Router } from "express";
import { accountController } from "../controllers/account.controller";
import { upload } from "../lib/multer";
import { authGuard } from "../middleware/auth.middleware";

const router = Router();

router.get("/me", authGuard, accountController.me);
router.post("/upload-profile-image", authGuard, upload.single("profile_image"), accountController.uploadProfileImage);

export default router;
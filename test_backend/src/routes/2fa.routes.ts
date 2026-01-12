import { Router } from "express";
import { twoFAController } from "../controllers/2fa.controller";
import { authGuard } from "../middleware/auth.middleware";

const router = Router();

router.post("/generate", authGuard, twoFAController.generate2FA);
router.post("/verify-code", authGuard, twoFAController.verify2FACode);

export default router;
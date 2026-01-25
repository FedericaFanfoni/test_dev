import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { validateBodyRequest } from "../middleware/validate.middleware";
import { loginSchema, otpSchema,registerSchema } from "../schemas/auth.schema";

const router = Router();

router.post("/register", validateBodyRequest(registerSchema), authController.register);
router.post("/activate", authController.activate);
router.post("/login", validateBodyRequest(loginSchema), authController.login);
router.post("/verify-otp", validateBodyRequest(otpSchema), authController.createSession);
router.get("/session", authController.getSession);
router.post("/refresh", authController.refresh);
router.post("/logout", authController.logout);

export default router;

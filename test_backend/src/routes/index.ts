import { Router } from "express";
import authRoutes from "./auth.routes";
import twoFARoutes from "./2fa.routes";
import accountRoutes from "./account.routes";
import stripeRoutes from "./stripe.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/2fa", twoFARoutes)
router.use("/account", accountRoutes);
router.use("/stripe", stripeRoutes);

export default router;
import { Router } from "express";
import { authGuard } from "../middleware/auth.middleware";
import { stripeController } from "../controllers/stripe.controller";

const router = Router();

router.post("/setup-intent", authGuard, stripeController.setupIntent);
router.post("/create-subscription", authGuard, stripeController.createSubscription);

export default router;

import { Router } from "express";

import { SubscriptionControllers } from "./subscription.controller";
import auth from "../../middlewares/auth";

const router = Router();

// Public: view SaaS tiers
router.get("/plans", SubscriptionControllers.getAllPlans);

// Vendor: upgrade subscription
router.post(
  "/upgrade",
  auth("vendor"),
  SubscriptionControllers.upgradeShopSubscription
);

export const SubscriptionRoutes = router;

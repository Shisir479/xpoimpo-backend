import { Router } from "express";
import { VendorTierControllers } from "./vendorTier.controller";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { VendorTierValidations } from "./vendorTier.validation";

const router = Router();

// Public: View active tiers (e.g. for registration or pricing showcase)
router.get("/", VendorTierControllers.getAllTiers);
router.get("/statistics", auth("admin", "super-admin" as any), VendorTierControllers.getTierStatistics);
router.get("/:id", VendorTierControllers.getTierById);

// Admin-only management routes
router.post(
  "/",
  auth("admin", "super-admin" as any),
  validateRequest(VendorTierValidations.createVendorTierZodSchema),
  VendorTierControllers.createTier
);

router.patch(
  "/:id",
  auth("admin", "super-admin" as any),
  validateRequest(VendorTierValidations.updateVendorTierZodSchema),
  VendorTierControllers.updateTier
);

router.delete(
  "/:id",
  auth("admin", "super-admin" as any),
  VendorTierControllers.deleteTier
);

router.post(
  "/assign",
  auth("admin", "super-admin" as any),
  VendorTierControllers.assignVendorTier
);

export const VendorTierRoutes = router;

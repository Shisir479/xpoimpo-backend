import { Router } from "express";
import auth from "../../middlewares/auth";
import { RFQControllers } from "./rfq.controller";

const router = Router();

// Post inquiry/RFQ on timeline (B2B Buyer, Customer, Admin)
router.post(
  "/",
  auth("customer", "admin", "super-admin"),
  RFQControllers.createRFQ
);

// View timeline (Vendor tier checked inside controller, Admin can always see)
router.get(
  "/timeline",
  auth("vendor", "admin", "super-admin"),
  RFQControllers.getTimelinePosts
);

// Submit quotation by vendor (Gold & Platinum only)
router.post(
  "/:rfqId/quote",
  auth("vendor"),
  RFQControllers.submitQuotation
);

router.get("/:id", auth("vendor", "customer", "admin", "super-admin"), RFQControllers.getSingleRFQ);

router.patch(
  "/:id/status",
  auth("customer", "admin", "super-admin"),
  RFQControllers.updateRFQStatus
);

export const RFQRoutes = router;

import { Router } from "express";
import auth from "../../middlewares/auth";
import { LeadControllers } from "./lead.controller";

const router = Router();

// Admin creates lead package
router.post(
  "/create",
  auth("admin", "super-admin"),
  LeadControllers.createLeadBundle
);

// Admin view all packages + download assignment tracking
router.get(
  "/admin-all",
  auth("admin", "super-admin"),
  LeadControllers.getAllLeadsForAdmin
);

// Vendor view free leads allowed by subscription tier
router.get(
  "/vendor-leads",
  auth("vendor"),
  LeadControllers.getVendorAccessibleLeads
);

// Download / Print PDF lead package (records vendor assignment and deduplication)
router.get(
  "/:id/download-pdf",
  auth("admin", "super-admin", "vendor"),
  LeadControllers.downloadLeadPackagePDF
);

export const LeadRoutes = router;

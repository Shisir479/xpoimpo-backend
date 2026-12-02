"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadRoutes = void 0;
const express_1 = require("express");
const auth_1 = __importDefault(require("../../middlewares/auth"));
const lead_controller_1 = require("./lead.controller");
const router = (0, express_1.Router)();
// Admin creates lead package
router.post("/create", (0, auth_1.default)("admin", "super-admin"), lead_controller_1.LeadControllers.createLeadBundle);
// Admin view all packages + download assignment tracking
router.get("/admin-all", (0, auth_1.default)("admin", "super-admin"), lead_controller_1.LeadControllers.getAllLeadsForAdmin);
// Vendor view free leads allowed by subscription tier
router.get("/vendor-leads", (0, auth_1.default)("vendor"), lead_controller_1.LeadControllers.getVendorAccessibleLeads);
// Download / Print PDF lead package (records vendor assignment and deduplication)
router.get("/:id/download-pdf", (0, auth_1.default)("admin", "super-admin", "vendor"), lead_controller_1.LeadControllers.downloadLeadPackagePDF);
exports.LeadRoutes = router;

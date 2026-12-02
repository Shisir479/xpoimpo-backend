"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VendorTierRoutes = void 0;
const express_1 = require("express");
const vendorTier_controller_1 = require("./vendorTier.controller");
const auth_1 = __importDefault(require("../../middlewares/auth"));
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const vendorTier_validation_1 = require("./vendorTier.validation");
const router = (0, express_1.Router)();
// Public: View active tiers (e.g. for registration or pricing showcase)
router.get("/", vendorTier_controller_1.VendorTierControllers.getAllTiers);
router.get("/statistics", (0, auth_1.default)("admin", "super-admin"), vendorTier_controller_1.VendorTierControllers.getTierStatistics);
router.get("/:id", vendorTier_controller_1.VendorTierControllers.getTierById);
// Admin-only management routes
router.post("/", (0, auth_1.default)("admin", "super-admin"), (0, validateRequest_1.default)(vendorTier_validation_1.VendorTierValidations.createVendorTierZodSchema), vendorTier_controller_1.VendorTierControllers.createTier);
router.patch("/:id", (0, auth_1.default)("admin", "super-admin"), (0, validateRequest_1.default)(vendorTier_validation_1.VendorTierValidations.updateVendorTierZodSchema), vendorTier_controller_1.VendorTierControllers.updateTier);
router.delete("/:id", (0, auth_1.default)("admin", "super-admin"), vendorTier_controller_1.VendorTierControllers.deleteTier);
router.post("/assign", (0, auth_1.default)("admin", "super-admin"), vendorTier_controller_1.VendorTierControllers.assignVendorTier);
exports.VendorTierRoutes = router;

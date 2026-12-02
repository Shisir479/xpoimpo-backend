"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionRoutes = void 0;
const express_1 = require("express");
const subscription_controller_1 = require("./subscription.controller");
const auth_1 = __importDefault(require("../../middlewares/auth"));
const router = (0, express_1.Router)();
// Public: view SaaS tiers
router.get("/plans", subscription_controller_1.SubscriptionControllers.getAllPlans);
// Vendor: upgrade subscription
router.post("/upgrade", (0, auth_1.default)("vendor"), subscription_controller_1.SubscriptionControllers.upgradeShopSubscription);
exports.SubscriptionRoutes = router;

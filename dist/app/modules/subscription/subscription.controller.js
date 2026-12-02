"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionControllers = void 0;
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const http_status_1 = __importDefault(require("http-status"));
const subscription_model_1 = require("./subscription.model");
const shop_model_1 = require("../shop/shop.model");
const handleAppError_1 = __importDefault(require("../../errors/handleAppError"));
// Get All Public Plans
const getAllPlans = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    let plans = yield subscription_model_1.SubscriptionPlanModel.find({ isActive: true });
    // Auto seed default plans if empty
    if (plans.length === 0) {
        const defaultPlans = [
            {
                name: "silver",
                title: "Silver Merchant (Free)",
                price: 0,
                durationMonths: 12,
                productLimit: 10,
                leadPdfAccess: false,
                timelineInquiryAccess: false,
                directChatAccess: false,
                features: [
                    "10 Products / Photos in Shop",
                    "Standard Storefront Profile",
                    "Basic Support",
                ],
            },
            {
                name: "gold",
                title: "Gold Merchant (Standard)",
                price: 999,
                durationMonths: 1,
                productLimit: 30,
                leadPdfAccess: true,
                timelineInquiryAccess: true,
                directChatAccess: true,
                features: [
                    "30 Products / Photos in Shop",
                    "Access to RFQ Inquiries",
                    "Monthly Buyer Leads Sheet",
                    "Direct Buyer Chat Support",
                    "Verified Gold Badge",
                ],
            },
            {
                name: "platinum",
                title: "Platinum Merchant (Enterprise)",
                price: 2499,
                durationMonths: 1,
                productLimit: 100,
                leadPdfAccess: true,
                timelineInquiryAccess: true,
                directChatAccess: true,
                features: [
                    "100 Products / Photos in Shop",
                    "Full Instant Timeline Access",
                    "Unlimited Buyer Lead PDFs",
                    "Priority Search Ranking",
                    "Direct Deal Closing & WhatsApp Integration",
                    "Exclusive Platinum Verification Badge",
                ],
            },
        ];
        plans = yield subscription_model_1.SubscriptionPlanModel.insertMany(defaultPlans);
    }
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Subscription plans fetched successfully",
        data: plans,
    });
}));
// Vendor: Upgrade / Subscribe to a plan
const upgradeShopSubscription = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const user = req.user;
    const { planName } = req.body; // "silver" | "gold" | "platinum"
    const plan = yield subscription_model_1.SubscriptionPlanModel.findOne({ name: planName });
    if (!plan) {
        throw new handleAppError_1.default(http_status_1.default.NOT_FOUND, "Subscription plan not found");
    }
    const shop = yield shop_model_1.ShopModel.findOne({ vendorId: user === null || user === void 0 ? void 0 : user._id });
    if (!shop) {
        throw new handleAppError_1.default(http_status_1.default.NOT_FOUND, "Vendor shop not found");
    }
    // Calculate expiry date
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + (plan.durationMonths || 1));
    shop.tier = plan.name;
    shop.maxProductsLimit = plan.productLimit;
    shop.subscriptionExpiresAt = expiresAt;
    yield shop.save();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: `Congratulations! Your shop has been successfully upgraded to ${plan.title}`,
        data: shop,
    });
}));
exports.SubscriptionControllers = {
    getAllPlans,
    upgradeShopSubscription,
};

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionPlanModel = void 0;
const mongoose_1 = require("mongoose");
const subscriptionPlanSchema = new mongoose_1.Schema({
    name: {
        type: String,
        enum: ["silver", "gold", "platinum"],
        required: true,
        unique: true,
    },
    title: { type: String, required: true },
    price: { type: Number, required: true, default: 0 },
    durationMonths: { type: Number, default: 1 },
    productLimit: { type: Number, required: true },
    leadPdfAccess: { type: Boolean, default: false },
    timelineInquiryAccess: { type: Boolean, default: false },
    directChatAccess: { type: Boolean, default: false },
    features: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });
exports.SubscriptionPlanModel = (0, mongoose_1.model)("subscription_plan", subscriptionPlanSchema);

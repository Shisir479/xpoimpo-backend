"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VendorTierModel = void 0;
const mongoose_1 = require("mongoose");
const vendorTierSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: [true, "Tier name is required"],
        trim: true,
    },
    slug: {
        type: String,
        required: [true, "Tier slug is required"],
        unique: true,
        lowercase: true,
        trim: true,
    },
    description: {
        type: String,
        default: "",
    },
    price: {
        type: Number,
        required: [true, "One-time registration price is required"],
        min: 0,
        default: 0,
    },
    currency: {
        type: String,
        default: "BDT",
        enum: ["BDT", "USD"],
    },
    durationMonths: {
        type: Number,
        default: 12,
        min: 1,
    },
    maxProducts: {
        type: Number,
        required: [true, "Maximum product limit is required"],
        min: 1,
        default: 10,
    },
    maxImagesPerProduct: {
        type: Number,
        default: 5,
        min: 1,
    },
    features: {
        type: [String],
        default: [],
    },
    hasFeaturedShop: {
        type: Boolean,
        default: false,
    },
    hasFeaturedProducts: {
        type: Boolean,
        default: false,
    },
    hasBusinessAnalytics: {
        type: Boolean,
        default: false,
    },
    hasPriorityListing: {
        type: Boolean,
        default: false,
    },
    canViewRfqBuyerInfo: {
        type: Boolean,
        default: true,
    },
    canViewRfqBuyerName: {
        type: Boolean,
        default: true,
    },
    canViewRfqBuyerPhone: {
        type: Boolean,
        default: true,
    },
    canViewRfqBuyerEmail: {
        type: Boolean,
        default: true,
    },
    canViewRfqBuyerLocation: {
        type: Boolean,
        default: true,
    },
    canSubmitRfqQuotation: {
        type: Boolean,
        default: true,
    },
    canSubmitProductQuotation: {
        type: Boolean,
        default: true,
    },
    badgeIcon: {
        type: String,
        default: "⭐",
    },
    displayOrder: {
        type: Number,
        default: 0,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
});
exports.VendorTierModel = (0, mongoose_1.model)("vendor_tier", vendorTierSchema);

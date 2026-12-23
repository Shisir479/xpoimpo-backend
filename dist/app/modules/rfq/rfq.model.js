"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RFQModel = void 0;
const mongoose_1 = require("mongoose");
const rfqProposalSchema = new mongoose_1.Schema({
    vendorId: { type: mongoose_1.Schema.Types.ObjectId, ref: "user", required: true },
    shopId: { type: mongoose_1.Schema.Types.ObjectId, ref: "shop", required: true },
    offeredPrice: { type: Number, required: true },
    unit: { type: String, default: "pcs" },
    minimumOrderQuantity: { type: Number, default: 1 },
    deliveryTimeDays: { type: Number, default: 7 },
    note: { type: String },
    createdAt: { type: Date, default: Date.now },
}, { _id: false });
const rfqSchema = new mongoose_1.Schema({
    buyerId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "user",
        required: [true, "Buyer ID is required"],
    },
    title: {
        type: String,
        required: [true, "Title is required"],
    },
    category: {
        type: String,
        required: [true, "Category is required"],
    },
    description: {
        type: String,
        required: [true, "Description is required"],
    },
    quantity: {
        type: Number,
        required: [true, "Quantity is required"],
    },
    unit: {
        type: String,
        default: "pcs",
    },
    targetPrice: {
        type: Number,
    },
    images: {
        type: [String],
        default: [],
    },
    deliveryLocation: {
        type: String,
    },
    packaging: {
        type: String,
        default: "",
    },
    buyerCountry: {
        type: String,
        default: "",
    },
    buyerCountryCode: {
        type: String,
        default: "",
    },
    buyerCountryFlag: {
        type: String,
        default: "",
    },
    deadline: {
        type: Date,
    },
    status: {
        type: String,
        enum: ["open", "closed", "in-negotiation"],
        default: "open",
    },
    proposals: {
        type: [rfqProposalSchema],
        default: [],
    },
    proposalsCount: {
        type: Number,
        default: 0,
    },
    targetShopId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "shop",
    },
    productId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "product",
    },
}, {
    timestamps: true,
});
exports.RFQModel = (0, mongoose_1.model)("rfq", rfqSchema);

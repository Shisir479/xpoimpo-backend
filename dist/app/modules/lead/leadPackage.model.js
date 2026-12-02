"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadPackageModel = void 0;
const mongoose_1 = require("mongoose");
const leadPackageSchema = new mongoose_1.Schema({
    title: {
        type: String,
        required: [true, "Lead package title is required"],
    },
    category: {
        type: String,
        required: [true, "Category is required"],
    },
    description: {
        type: String,
    },
    buyers: [
        {
            type: mongoose_1.Schema.Types.ObjectId,
            ref: "user",
        },
    ],
    tierAccess: {
        type: [String],
        enum: ["silver", "gold", "platinum"],
        default: ["platinum"],
    },
    pdfUrl: {
        type: String,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
});
exports.LeadPackageModel = (0, mongoose_1.model)("lead_package", leadPackageSchema);

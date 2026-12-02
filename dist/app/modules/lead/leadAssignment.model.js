"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadAssignmentModel = void 0;
const mongoose_1 = require("mongoose");
const leadAssignmentSchema = new mongoose_1.Schema({
    leadPackageId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "lead_package",
        required: true,
    },
    vendorId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "user",
        required: true,
    },
    shopId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "shop",
        required: true,
    },
    tierAtDownload: {
        type: String,
        enum: ["silver", "gold", "platinum"],
        required: true,
    },
    downloadedAt: {
        type: Date,
        default: Date.now,
    },
    ipAddress: {
        type: String,
    },
}, {
    timestamps: true,
});
exports.LeadAssignmentModel = (0, mongoose_1.model)("lead_assignment", leadAssignmentSchema);

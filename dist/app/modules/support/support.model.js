"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupportModel = void 0;
const mongoose_1 = require("mongoose");
const supportSchema = new mongoose_1.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, default: "", trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    role: {
        type: String,
        enum: ["buyer", "vendor", "guest"],
        default: "guest",
    },
    status: {
        type: String,
        enum: ["pending", "resolved"],
        default: "pending",
    },
}, { timestamps: true });
exports.SupportModel = (0, mongoose_1.model)("Support", supportSchema);

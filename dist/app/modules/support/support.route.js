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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupportRoutes = void 0;
const express_1 = require("express");
const support_model_1 = require("./support.model");
const router = (0, express_1.Router)();
// Public: Submit Contact Us / Support message
router.post("/", (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, email, phone, subject, message, role } = req.body;
        const created = yield support_model_1.SupportModel.create({
            name,
            email,
            phone: phone || "",
            subject: subject || "General Support",
            message,
            role: role === "vendor" || role === "buyer" ? role : "guest",
            status: "pending",
        });
        res.status(201).json({
            success: true,
            message: "Support message submitted successfully!",
            data: created,
        });
    }
    catch (err) {
        next(err);
    }
}));
// Admin: Get all support messages
router.get("/", (_req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const list = yield support_model_1.SupportModel.find().sort({ createdAt: -1 }).lean();
        res.status(200).json({
            success: true,
            message: "Support messages fetched successfully",
            data: list,
        });
    }
    catch (err) {
        next(err);
    }
}));
// Admin: Update status (pending / resolved)
router.patch("/:id", (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { status } = req.body;
        const updated = yield support_model_1.SupportModel.findByIdAndUpdate(req.params.id, { status }, { new: true });
        res.status(200).json({
            success: true,
            message: "Support status updated successfully",
            data: updated,
        });
    }
    catch (err) {
        next(err);
    }
}));
// Admin: Delete support message
router.delete("/:id", (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield support_model_1.SupportModel.findByIdAndDelete(req.params.id);
        res.status(200).json({
            success: true,
            message: "Support message deleted successfully",
        });
    }
    catch (err) {
        next(err);
    }
}));
exports.SupportRoutes = router;

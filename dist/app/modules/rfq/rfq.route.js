"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.RFQRoutes = void 0;
const express_1 = require("express");
const auth_1 = __importDefault(require("../../middlewares/auth"));
const multer_config_1 = require("../../config/multer.config");
const rfq_controller_1 = require("./rfq.controller");
const router = (0, express_1.Router)();
// Get RFQs (Buyers see their own, Vendors/Admins see all open RFQs)
router.get("/", (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { RFQModel } = yield Promise.resolve().then(() => __importStar(require("./rfq.model")));
        let filter = {};
        let hideBuyerInfo = false;
        let hideBuyerName = false;
        let hideBuyerPhone = false;
        let hideBuyerEmail = false;
        let hideBuyerLocation = false;
        let canSubmitQuotation = true;
        let canSubmitProductQuotation = true;
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith("Bearer ")) {
            try {
                const jwt = yield Promise.resolve().then(() => __importStar(require("jsonwebtoken")));
                const config = (yield Promise.resolve().then(() => __importStar(require("../../config")))).default;
                const decoded = jwt.default.verify(authHeader.split(" ")[1], config.jwt_access_secret);
                const uid = (decoded === null || decoded === void 0 ? void 0 : decoded._id) || (decoded === null || decoded === void 0 ? void 0 : decoded.userId);
                if (((decoded === null || decoded === void 0 ? void 0 : decoded.role) === "buyer" || (decoded === null || decoded === void 0 ? void 0 : decoded.role) === "customer") && uid) {
                    filter = { buyerId: uid };
                }
                else if ((decoded === null || decoded === void 0 ? void 0 : decoded.role) === "vendor" && uid) {
                    const { ShopModel } = yield Promise.resolve().then(() => __importStar(require("../shop/shop.model")));
                    const shop = yield ShopModel.findOne({ vendorId: uid }).lean();
                    if (shop) {
                        filter = {
                            $or: [
                                { targetShopId: { $exists: false } },
                                { targetShopId: null },
                                { targetShopId: shop._id },
                                { buyerId: uid },
                            ],
                        };
                        if (shop.tier) {
                            const { VendorTierModel } = yield Promise.resolve().then(() => __importStar(require("../vendorTier/vendorTier.model")));
                            const tierDoc = yield VendorTierModel.findOne({ slug: shop.tier }).lean();
                            if (tierDoc && tierDoc.canViewRfqBuyerInfo === false) {
                                hideBuyerInfo = true;
                            }
                            if (tierDoc && tierDoc.canViewRfqBuyerName === false) {
                                hideBuyerName = true;
                            }
                            if (tierDoc && tierDoc.canViewRfqBuyerPhone === false) {
                                hideBuyerPhone = true;
                            }
                            if (tierDoc && tierDoc.canViewRfqBuyerEmail === false) {
                                hideBuyerEmail = true;
                            }
                            if (tierDoc && tierDoc.canViewRfqBuyerLocation === false) {
                                hideBuyerLocation = true;
                            }
                            if (tierDoc && tierDoc.canSubmitRfqQuotation === false) {
                                canSubmitQuotation = false;
                            }
                            if (tierDoc && tierDoc.canSubmitProductQuotation === false) {
                                canSubmitProductQuotation = false;
                            }
                        }
                    }
                }
            }
            catch (_a) {
                // ignore invalid token for public/vendor feed
            }
        }
        const list = yield RFQModel.find(filter)
            .sort({ createdAt: -1 })
            .populate("buyerId", "name email companyName contactNo role country countryCode countryFlag address image")
            .populate("proposals.vendorId", "name email contactNo")
            .populate("proposals.shopId", "basicInfo.name shopSetting.contactNo")
            .lean();
        const finalData = list.map((item) => {
            var _a, _b, _c, _d, _e;
            const buyerCountry = item.buyerCountry ||
                ((_a = item.buyerId) === null || _a === void 0 ? void 0 : _a.country) ||
                ((_c = (_b = item.buyerId) === null || _b === void 0 ? void 0 : _b.address) === null || _c === void 0 ? void 0 : _c.country) ||
                "";
            const buyerCountryCode = item.buyerCountryCode || ((_d = item.buyerId) === null || _d === void 0 ? void 0 : _d.countryCode) || "";
            const buyerCountryFlag = item.buyerCountryFlag ||
                ((_e = item.buyerId) === null || _e === void 0 ? void 0 : _e.countryFlag) ||
                (buyerCountryCode
                    ? `https://flagcdn.com/w40/${String(buyerCountryCode).toLowerCase()}.png`
                    : "");
            return Object.assign(Object.assign(Object.assign(Object.assign({}, item), { buyerCountry,
                buyerCountryCode,
                buyerCountryFlag,
                canSubmitQuotation,
                canSubmitProductQuotation }), (hideBuyerLocation ? { deliveryLocation: "Hidden" } : {})), (item.buyerId
                ? {
                    buyerId: Object.assign(Object.assign({}, item.buyerId), { country: buyerCountry, countryCode: buyerCountryCode, countryFlag: buyerCountryFlag, name: hideBuyerName ? "Hidden" : item.buyerId.name, contactNo: hideBuyerInfo || hideBuyerPhone
                            ? "Hidden"
                            : item.buyerId.contactNo, email: hideBuyerInfo || hideBuyerEmail
                            ? "Hidden"
                            : item.buyerId.email, companyName: hideBuyerInfo ? "Hidden" : item.buyerId.companyName }),
                }
                : {}));
        });
        res.status(200).json({
            success: true,
            message: "RFQs fetched successfully",
            data: finalData,
        });
    }
    catch (err) {
        next(err);
    }
}));
// Post inquiry/RFQ on timeline (B2B Buyer, Customer, Admin)
router.post("/", multer_config_1.multerUpload.array("images", 5), rfq_controller_1.RFQControllers.createRFQ);
// View timeline (Vendor tier checked inside controller, Admin can always see)
router.get("/timeline", (0, auth_1.default)("vendor", "admin", "super-admin"), rfq_controller_1.RFQControllers.getTimelinePosts);
// Submit quotation by vendor
router.post("/:rfqId/quote", rfq_controller_1.RFQControllers.submitQuotation);
router.get("/:id", (0, auth_1.default)("vendor", "customer", "admin", "super-admin"), rfq_controller_1.RFQControllers.getSingleRFQ);
router.patch("/:id/status", (0, auth_1.default)("customer", "admin", "super-admin"), rfq_controller_1.RFQControllers.updateRFQStatus);
router.patch("/:id", (0, auth_1.default)("customer", "admin", "super-admin"), (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { RFQModel } = yield Promise.resolve().then(() => __importStar(require("./rfq.model")));
        const updated = yield RFQModel.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
        });
        res.status(200).json({
            success: true,
            message: "RFQ updated successfully",
            data: updated,
        });
    }
    catch (err) {
        next(err);
    }
}));
router.delete("/:id", (0, auth_1.default)("customer", "admin", "super-admin"), (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { RFQModel } = yield Promise.resolve().then(() => __importStar(require("./rfq.model")));
        yield RFQModel.findByIdAndDelete(req.params.id);
        res.status(200).json({
            success: true,
            message: "RFQ deleted successfully",
        });
    }
    catch (err) {
        next(err);
    }
}));
exports.RFQRoutes = router;

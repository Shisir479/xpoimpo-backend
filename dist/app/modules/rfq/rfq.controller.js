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
exports.RFQControllers = void 0;
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const http_status_1 = __importDefault(require("http-status"));
const rfq_model_1 = require("./rfq.model");
const shop_model_1 = require("../shop/shop.model");
const user_model_1 = require("../user/user.model");
const vendorTier_model_1 = require("../vendorTier/vendorTier.model");
const handleAppError_1 = __importDefault(require("../../errors/handleAppError"));
// Create RFQ / Timeline Post (by B2B Buyer or Customer)
const createRFQ = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    let body = req.body || {};
    if (typeof body.data === "string") {
        try {
            body = JSON.parse(body.data);
        }
        catch (_d) {
            // keep raw body
        }
    }
    const buyerId = ((_a = req.user) === null || _a === void 0 ? void 0 : _a._id) ||
        ((_b = req.user) === null || _b === void 0 ? void 0 : _b.userId) ||
        body.buyerId;
    const uploadedFiles = Array.isArray(req.files)
        ? req.files
        : [];
    const uploadedUrls = uploadedFiles
        .map((file) => file === null || file === void 0 ? void 0 : file.path)
        .filter(Boolean);
    let existingImages = [];
    if (Array.isArray(body.images)) {
        existingImages = body.images.filter(Boolean);
    }
    else if (typeof body.images === "string" && body.images.trim()) {
        try {
            const parsed = JSON.parse(body.images);
            existingImages = Array.isArray(parsed) ? parsed.filter(Boolean) : [body.images];
        }
        catch (_e) {
            existingImages = [body.images];
        }
    }
    const images = [...uploadedUrls, ...existingImages];
    const buyer = buyerId
        ? yield user_model_1.UserModel.findById(buyerId).select("country countryCode countryFlag address")
        : null;
    const buyerCountry = String((buyer === null || buyer === void 0 ? void 0 : buyer.country) ||
        ((_c = buyer === null || buyer === void 0 ? void 0 : buyer.address) === null || _c === void 0 ? void 0 : _c.country) ||
        body.buyerCountry ||
        body.country ||
        "").trim();
    const buyerCountryCode = String((buyer === null || buyer === void 0 ? void 0 : buyer.countryCode) || body.buyerCountryCode || body.countryCode || "")
        .trim()
        .toLowerCase();
    const buyerCountryFlag = String((buyer === null || buyer === void 0 ? void 0 : buyer.countryFlag) ||
        body.buyerCountryFlag ||
        body.countryFlag ||
        (buyerCountryCode ? `https://flagcdn.com/w40/${buyerCountryCode}.png` : "")).trim();
    // Persist country & flag on buyer profile if provided and not yet saved
    if (buyer && !buyer.country && buyerCountry) {
        yield user_model_1.UserModel.findByIdAndUpdate(buyerId, {
            country: buyerCountry,
            countryCode: buyerCountryCode,
            countryFlag: buyerCountryFlag,
            "address.country": buyerCountry,
        });
    }
    const payload = Object.assign(Object.assign(Object.assign(Object.assign({}, body), { buyerId, quantity: Number(body.quantity) || 1 }), (body.targetPrice !== undefined && body.targetPrice !== ""
        ? { targetPrice: Number(body.targetPrice) }
        : { targetPrice: undefined })), { images,
        buyerCountry,
        buyerCountryCode,
        buyerCountryFlag });
    const result = yield rfq_model_1.RFQModel.create(payload);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: "Inquiry / RFQ posted on timeline successfully!",
        data: result,
    });
}));
// Get Timeline Posts (Filter for Platinum & Gold vendors or Admin)
const getTimelinePosts = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const user = req.user;
    let hideBuyerInfo = false;
    if ((user === null || user === void 0 ? void 0 : user.role) === "vendor") {
        const shop = yield shop_model_1.ShopModel.findOne({ vendorId: user._id || user.userId });
        if (shop === null || shop === void 0 ? void 0 : shop.tier) {
            const tierDoc = yield vendorTier_model_1.VendorTierModel.findOne({ slug: shop.tier });
            if (tierDoc && tierDoc.canViewRfqBuyerInfo === false) {
                hideBuyerInfo = true;
            }
        }
    }
    const query = {};
    if (req.query.category && req.query.category !== "All") {
        query.category = req.query.category;
    }
    if (req.query.status) {
        query.status = req.query.status;
    }
    else {
        query.status = "open";
    }
    const result = yield rfq_model_1.RFQModel.find(query)
        .populate("buyerId", "name email contactNo companyName buyerCategory image country countryCode countryFlag address")
        .sort("-createdAt")
        .lean();
    const finalData = hideBuyerInfo
        ? result.map((item) => (Object.assign(Object.assign({}, item), { buyerId: {
                name: "Verified Buyer (Upgrade Tier to View)",
                email: "Hidden",
                contactNo: "Hidden",
                companyName: "Hidden",
            } })))
        : result;
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Timeline inquiries fetched successfully",
        data: finalData,
    });
}));
// Submit Quotation / Proposal by Vendor
const submitQuotation = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const user = req.user;
    const vendorId = (user === null || user === void 0 ? void 0 : user._id) || (user === null || user === void 0 ? void 0 : user.userId) || req.body.vendorId;
    const { rfqId } = req.params;
    const { offeredPrice, minimumOrderQuantity, deliveryTimeDays, note, unit } = req.body;
    const shop = yield shop_model_1.ShopModel.findOne({ vendorId });
    if (!shop) {
        throw new handleAppError_1.default(http_status_1.default.NOT_FOUND, "Vendor shop profile not found.");
    }
    // Silver tier vendors cannot submit quotations
    if (shop.tier === "silver") {
        throw new handleAppError_1.default(http_status_1.default.FORBIDDEN, "Silver tier merchants cannot submit direct quotations. Please upgrade to Gold or Platinum.");
    }
    const rfq = yield rfq_model_1.RFQModel.findById(rfqId);
    if (!rfq) {
        throw new handleAppError_1.default(http_status_1.default.NOT_FOUND, "Inquiry (RFQ) not found.");
    }
    const proposal = {
        vendorId,
        shopId: shop._id,
        offeredPrice,
        minimumOrderQuantity: minimumOrderQuantity || 1,
        deliveryTimeDays: deliveryTimeDays || 7,
        unit: unit || rfq.unit || "pcs",
        note: note || "",
        createdAt: new Date(),
    };
    const existingIdx = rfq.proposals.findIndex((p) => String(p.vendorId) === String(vendorId));
    if (existingIdx >= 0) {
        rfq.proposals[existingIdx] = Object.assign(Object.assign({}, rfq.proposals[existingIdx]), proposal);
    }
    else {
        rfq.proposals.push(proposal);
    }
    rfq.proposalsCount = rfq.proposals.length;
    yield rfq.save();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Quotation submitted successfully to buyer!",
        data: rfq,
    });
}));
// Get Single RFQ
const getSingleRFQ = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const result = yield rfq_model_1.RFQModel.findById(id)
        .populate("buyerId", "name email contactNo companyName buyerCategory image country countryCode countryFlag address")
        .populate("proposals.shopId", "basicInfo logo tier");
    if (!result) {
        throw new handleAppError_1.default(http_status_1.default.NOT_FOUND, "Inquiry (RFQ) not found");
    }
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "RFQ fetched successfully",
        data: result,
    });
}));
// Update RFQ Status
const updateRFQStatus = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const result = yield rfq_model_1.RFQModel.findByIdAndUpdate(id, { status: req.body.status }, { new: true });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "RFQ status updated successfully",
        data: result,
    });
}));
exports.RFQControllers = {
    createRFQ,
    getTimelinePosts,
    submitQuotation,
    getSingleRFQ,
    updateRFQStatus,
};

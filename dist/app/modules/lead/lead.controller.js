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
exports.LeadControllers = void 0;
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const http_status_1 = __importDefault(require("http-status"));
const leadPackage_model_1 = require("./leadPackage.model");
const leadAssignment_model_1 = require("./leadAssignment.model");
const user_model_1 = require("../user/user.model");
const shop_model_1 = require("../shop/shop.model");
const handleAppError_1 = __importDefault(require("../../errors/handleAppError"));
// Admin: Collect buyers & create lead package
const createLeadBundle = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { title, category, description, buyerCategory, tierAccess } = req.body;
    let buyerIds = req.body.buyers;
    if (!buyerIds || buyerIds.length === 0) {
        const buyers = yield user_model_1.UserModel.find(Object.assign({ role: "customer" }, (buyerCategory ? { buyerCategory } : {}))).select("_id");
        buyerIds = buyers.map((b) => b._id);
    }
    const result = yield leadPackage_model_1.LeadPackageModel.create({
        title,
        category,
        description,
        buyers: buyerIds,
        tierAccess: tierAccess || ["platinum", "gold"],
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: "Verified buyer lead package created successfully",
        data: result,
    });
}));
// Admin: View all lead packages with assignment counts
const getAllLeadsForAdmin = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const packages = yield leadPackage_model_1.LeadPackageModel.find()
        .populate("buyers", "name email contactNo companyName buyerCategory address")
        .sort("-createdAt");
    const assignments = yield leadAssignment_model_1.LeadAssignmentModel.find()
        .populate("vendorId", "name email")
        .populate("shopId", "basicInfo");
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Lead packages and assignment audit logs fetched",
        data: {
            packages,
            assignments,
        },
    });
}));
// Vendor: Get leads accessible to their subscription tier & download tracking
const getVendorAccessibleLeads = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const user = req.user;
    const shop = yield shop_model_1.ShopModel.findOne({ vendorId: user === null || user === void 0 ? void 0 : user._id });
    if (!shop) {
        throw new handleAppError_1.default(http_status_1.default.NOT_FOUND, "Shop not found for this vendor");
    }
    const currentTier = shop.tier || "silver";
    if (currentTier === "silver") {
        (0, sendResponse_1.default)(res, {
            statusCode: http_status_1.default.OK,
            success: true,
            message: "Silver merchants have no free buyer lead access. Upgrade to Gold or Platinum.",
            data: {
                currentTier,
                leads: [],
            },
        });
        return;
    }
    const leads = yield leadPackage_model_1.LeadPackageModel.find({
        isActive: true,
        tierAccess: currentTier,
    }).populate("buyers", "name companyName buyerCategory address");
    const myDownloads = yield leadAssignment_model_1.LeadAssignmentModel.find({ shopId: shop._id });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Accessible buyer leads fetched for vendor",
        data: {
            currentTier,
            leads,
            downloadedPackageIds: myDownloads.map((d) => d.leadPackageId),
        },
    });
}));
// Vendor / Admin: Record Download and Fetch Full Lead Data for PDF
const downloadLeadPackagePDF = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const user = req.user;
    const { id } = req.params;
    const leadPackage = yield leadPackage_model_1.LeadPackageModel.findById(id).populate("buyers", "name email contactNo companyName buyerCategory address");
    if (!leadPackage) {
        throw new handleAppError_1.default(http_status_1.default.NOT_FOUND, "Lead package not found");
    }
    // If vendor, check quota and track assignment
    if ((user === null || user === void 0 ? void 0 : user.role) === "vendor") {
        const shop = yield shop_model_1.ShopModel.findOne({ vendorId: user._id });
        if (!shop) {
            throw new handleAppError_1.default(http_status_1.default.NOT_FOUND, "Shop not found");
        }
        if (!leadPackage.tierAccess.includes(shop.tier)) {
            throw new handleAppError_1.default(http_status_1.default.FORBIDDEN, `Your ${(_a = shop.tier) === null || _a === void 0 ? void 0 : _a.toUpperCase()} plan does not have access to this lead package.`);
        }
        // Deduplicate: track if not downloaded yet
        const alreadyDownloaded = yield leadAssignment_model_1.LeadAssignmentModel.findOne({
            leadPackageId: leadPackage._id,
            shopId: shop._id,
        });
        if (!alreadyDownloaded) {
            yield leadAssignment_model_1.LeadAssignmentModel.create({
                leadPackageId: leadPackage._id,
                vendorId: user._id,
                shopId: shop._id,
                tierAtDownload: shop.tier,
                ipAddress: req.ip,
            });
        }
    }
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Lead package PDF data prepared and download tracked",
        data: leadPackage,
    });
}));
exports.LeadControllers = {
    createLeadBundle,
    getAllLeadsForAdmin,
    getVendorAccessibleLeads,
    downloadLeadPackagePDF,
};

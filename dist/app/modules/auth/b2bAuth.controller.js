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
exports.B2BAuthControllers = void 0;
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const http_status_1 = __importDefault(require("http-status"));
const user_model_1 = require("../user/user.model");
const shop_model_1 = require("../shop/shop.model");
const handleAppError_1 = __importDefault(require("../../errors/handleAppError"));
// 1. Register B2B Buyer
const registerBuyer = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, email, password, contactNo, companyName, buyerCategory, businessType, designation, address, country, countryCode, countryFlag, } = req.body;
    const resolvedCountry = (country || (address === null || address === void 0 ? void 0 : address.country) || "").trim();
    const resolvedCountryCode = (countryCode || "").trim().toLowerCase();
    const resolvedCountryFlag = (countryFlag ||
        (resolvedCountryCode ? `https://flagcdn.com/w40/${resolvedCountryCode}.png` : "")).trim();
    if (!resolvedCountry || (!resolvedCountryFlag && !resolvedCountryCode)) {
        throw new handleAppError_1.default(http_status_1.default.BAD_REQUEST, "Buyer country name and country flag are required!");
    }
    const existing = yield user_model_1.UserModel.findOne({
        $or: [{ email }, { contactNo }],
    });
    if (existing) {
        throw new handleAppError_1.default(http_status_1.default.BAD_REQUEST, "Email or phone number already registered");
    }
    const user = yield user_model_1.UserModel.create({
        name,
        email,
        password,
        contactNo,
        role: "buyer",
        companyName,
        buyerCategory,
        designation: designation || "",
        country: resolvedCountry,
        countryCode: resolvedCountryCode,
        countryFlag: resolvedCountryFlag,
        address: Object.assign(Object.assign({}, (address || {})), { country: resolvedCountry }),
        auths: [{ provider: "email", providerId: email }],
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: "B2B Buyer registered successfully",
        data: user,
    });
}));
const vendorTier_model_1 = require("../vendorTier/vendorTier.model");
const vendorTier_service_1 = require("../vendorTier/vendorTier.service");
// 2. Register Vendor & Auto-create Shop with chosen Dynamic Tier
const registerVendor = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e;
    let body = req.body;
    if (typeof body.data === "string") {
        try {
            body = Object.assign(Object.assign({}, body), JSON.parse(body.data));
        }
        catch (_f) {
            // keep body as is
        }
    }
    const { name, email, password, contactNo, shopName, category, tier: requestedTier, address, transactionId, paymentMethod, logoUrl, } = body;
    const files = req.files;
    const uploadedLogo = ((_b = (_a = files === null || files === void 0 ? void 0 : files.logo) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.path) ||
        ((_c = req.file) === null || _c === void 0 ? void 0 : _c.path) ||
        logoUrl ||
        "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=400&auto=format&fit=crop";
    const uploadedCover = ((_e = (_d = files === null || files === void 0 ? void 0 : files.coverImage) === null || _d === void 0 ? void 0 : _d[0]) === null || _e === void 0 ? void 0 : _e.path) || "";
    const existing = yield user_model_1.UserModel.findOne({
        $or: [{ email }, { contactNo }],
    });
    if (existing) {
        throw new handleAppError_1.default(http_status_1.default.BAD_REQUEST, "Email or phone number already registered");
    }
    // Ensure default tiers exist in DB
    yield vendorTier_service_1.VendorTierServices.seedDefaultTiersIfEmpty();
    // Find dynamic tier
    const tierDoc = yield vendorTier_model_1.VendorTierModel.findOne({
        $or: [{ slug: requestedTier }, { name: requestedTier }],
    });
    const tierSlug = (tierDoc === null || tierDoc === void 0 ? void 0 : tierDoc.slug) || "standard";
    const tierName = (tierDoc === null || tierDoc === void 0 ? void 0 : tierDoc.name) || "Standard Merchant";
    const maxProducts = (tierDoc === null || tierDoc === void 0 ? void 0 : tierDoc.maxProducts) || 10;
    const maxImages = (tierDoc === null || tierDoc === void 0 ? void 0 : tierDoc.maxImagesPerProduct) || 5;
    const price = (tierDoc === null || tierDoc === void 0 ? void 0 : tierDoc.price) || 0;
    // 1. Create Vendor User
    const vendor = yield user_model_1.UserModel.create({
        name,
        email,
        password,
        contactNo,
        role: "vendor",
        status: "active",
        auths: [{ provider: "email", providerId: email }],
    });
    // 2. Auto Create Shop with Lifetime Activation
    const slug = (shopName || name)
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-") + `-${Date.now().toString().slice(-4)}`;
    let parsedAddress = {};
    if (typeof address === "string") {
        try {
            parsedAddress = JSON.parse(address);
        }
        catch (_g) {
            parsedAddress = { district: address };
        }
    }
    else if (address && typeof address === "object") {
        parsedAddress = address;
    }
    const resolvedCity = (parsedAddress === null || parsedAddress === void 0 ? void 0 : parsedAddress.city) || (parsedAddress === null || parsedAddress === void 0 ? void 0 : parsedAddress.district) || "New York";
    const resolvedState = (parsedAddress === null || parsedAddress === void 0 ? void 0 : parsedAddress.state) || (parsedAddress === null || parsedAddress === void 0 ? void 0 : parsedAddress.district) || "NY";
    const resolvedCountry = (parsedAddress === null || parsedAddress === void 0 ? void 0 : parsedAddress.country) || "United States";
    const resolvedStreet = (parsedAddress === null || parsedAddress === void 0 ? void 0 : parsedAddress.streetAddress) || "Market Street";
    const resolvedZip = (parsedAddress === null || parsedAddress === void 0 ? void 0 : parsedAddress.zip) || "10001";
    const shop = yield shop_model_1.ShopModel.create({
        vendorId: vendor._id,
        logo: uploadedLogo,
        coverImage: uploadedCover,
        basicInfo: {
            name: shopName || `${name}'s Wholesale Hub`,
            slug,
            description: `${category || "General"} Merchant Shop on Xpoimpo`,
        },
        shopAddress: {
            country: resolvedCountry,
            city: resolvedCity,
            state: resolvedState,
            zip: resolvedZip,
            streetAddress: resolvedStreet,
        },
        notificationEmail: {
            notificationEmail: email,
            isEnabled: true,
        },
        shopSetting: {
            contactNo,
        },
        tier: tierSlug,
        tierId: tierDoc === null || tierDoc === void 0 ? void 0 : tierDoc._id,
        maxProductsLimit: maxProducts,
        maxImagesLimit: maxImages,
        isFeaturedShop: (tierDoc === null || tierDoc === void 0 ? void 0 : tierDoc.hasFeaturedShop) || false,
        hasPriorityListing: (tierDoc === null || tierDoc === void 0 ? void 0 : tierDoc.hasPriorityListing) || false,
        status: "active",
        isApproved: true,
        paymentInfoRecord: {
            amount: price,
            transactionId: transactionId || `TXN-REG-${Date.now().toString().slice(-6)}`,
            paidAt: new Date(),
            paymentMethod: paymentMethod || (price === 0 ? "free-tier" : "one-time-registration"),
            tierName: tierName,
        },
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: `Congratulations! Vendor registered and ${tierName} lifetime storefront created successfully!`,
        data: {
            vendor,
            shop,
        },
    });
}));
// 3. Super Admin: Export All Buyers / Vendors as CSV / Excel / Word-Ready Format
const exportUsersData = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { role } = req.query; // "customer" (buyers) or "vendor"
    const filter = {};
    if (role)
        filter.role = role;
    const users = yield user_model_1.UserModel.find(filter)
        .select("name email contactNo role companyName buyerCategory designation country countryFlag address status createdAt")
        .sort("-createdAt");
    // Format as clean tabular JSON for download/Excel export
    const exportData = users.map((u, i) => {
        var _a;
        return ({
            "SL": i + 1,
            "Name": u.name,
            "Email": u.email || "N/A",
            "Contact No": u.contactNo || "N/A",
            "Role": u.role === "vendor" ? "Vendor / Merchant" : "Buyer / Customer",
            "Company / Store": u.companyName || "N/A",
            "Designation": u.designation || "N/A",
            "Category": u.buyerCategory || "N/A",
            "Country": u.country || ((_a = u.address) === null || _a === void 0 ? void 0 : _a.country) || "N/A",
            "Account Status": u.status,
            "Registered Date": u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "N/A",
        });
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Users data prepared for download",
        data: exportData,
    });
}));
exports.B2BAuthControllers = {
    registerBuyer,
    registerVendor,
    exportUsersData,
};

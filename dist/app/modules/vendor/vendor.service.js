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
exports.vendorServices = void 0;
const vendor_model_1 = require("./vendor.model");
const user_model_1 = require("../user/user.model");
const shop_model_1 = require("../shop/shop.model");
const product_model_1 = require("../product/product.model");
const createVendorOnDB = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield vendor_model_1.VendorModel.create(payload);
    return result;
});
const formatShopAddress = (shopAddress) => {
    if (!shopAddress)
        return "United States";
    const parseMaybeJson = (val) => {
        if (typeof val !== "string")
            return val;
        const trimmed = val.trim();
        if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
            try {
                return JSON.parse(trimmed);
            }
            catch (_a) {
                return trimmed;
            }
        }
        return trimmed;
    };
    const parts = [];
    const collect = (input) => {
        const parsed = parseMaybeJson(input);
        if (!parsed)
            return;
        if (typeof parsed === "string") {
            if (parsed.trim())
                parts.push(parsed.trim());
        }
        else if (typeof parsed === "object") {
            const obj = parsed;
            for (const key of [
                "streetAddress",
                "street",
                "area",
                "city",
                "district",
                "state",
                "country",
            ]) {
                if (obj[key])
                    collect(obj[key]);
            }
        }
    };
    collect(shopAddress);
    const uniqueParts = Array.from(new Set(parts.map((p) => p.trim()).filter(Boolean)));
    return uniqueParts.length > 0 ? uniqueParts.join(", ") : "United States";
};
const getAllVendorFromDB = (query) => __awaiter(void 0, void 0, void 0, function* () {
    // Query all users who have role = "vendor"
    const userFilter = { role: "vendor" };
    if (query.searchTerm) {
        const regex = new RegExp(String(query.searchTerm), "i");
        userFilter.$or = [{ name: regex }, { email: regex }, { contactNo: regex }];
    }
    const vendors = yield user_model_1.UserModel.find(userFilter).sort({ createdAt: -1 }).lean();
    // Populate their corresponding shop & product counts (lightweight select)
    const vendorData = yield Promise.all(vendors.map((v) => __awaiter(void 0, void 0, void 0, function* () {
        var _a, _b, _c, _d;
        const shop = yield shop_model_1.ShopModel.findOne({ vendorId: v._id })
            .select("logo coverImage basicInfo shopAddress status tier isFeaturedShop sortOrder createdAt")
            .lean();
        const productCount = shop ? yield product_model_1.ProductModel.countDocuments({ shopId: shop._id }) : 0;
        return {
            _id: (_a = v._id) === null || _a === void 0 ? void 0 : _a.toString(),
            name: ((_b = shop === null || shop === void 0 ? void 0 : shop.basicInfo) === null || _b === void 0 ? void 0 : _b.name) || v.name || "Vendor",
            ownerName: v.name,
            contactEmail: v.email || "N/A",
            phone: v.contactNo || "N/A",
            status: (shop === null || shop === void 0 ? void 0 : shop.status) === "active" ? "Active" : (v.status === "active" ? "Active" : "Pending"),
            createdAt: v.createdAt || (shop === null || shop === void 0 ? void 0 : shop.createdAt) || new Date(),
            products: productCount,
            sales: `৳0`,
            tier: (shop === null || shop === void 0 ? void 0 : shop.tier) || "Standard",
            shopId: ((_c = shop === null || shop === void 0 ? void 0 : shop._id) === null || _c === void 0 ? void 0 : _c.toString()) || null,
            logo: (shop === null || shop === void 0 ? void 0 : shop.logo) || (shop === null || shop === void 0 ? void 0 : shop.coverImage) || v.image || "",
            description: ((_d = shop === null || shop === void 0 ? void 0 : shop.basicInfo) === null || _d === void 0 ? void 0 : _d.description) || "",
            city: formatShopAddress(shop === null || shop === void 0 ? void 0 : shop.shopAddress),
            isFeaturedShop: Boolean(shop === null || shop === void 0 ? void 0 : shop.isFeaturedShop),
            sortOrder: typeof (shop === null || shop === void 0 ? void 0 : shop.sortOrder) === "number" && shop.sortOrder < 999999
                ? shop.sortOrder
                : null,
        };
    })));
    vendorData.sort((a, b) => {
        var _a, _b;
        const orderDiff = ((_a = a.sortOrder) !== null && _a !== void 0 ? _a : 999999) - ((_b = b.sortOrder) !== null && _b !== void 0 ? _b : 999999);
        if (orderDiff !== 0)
            return orderDiff;
        const featuredDiff = Number(b.isFeaturedShop) - Number(a.isFeaturedShop);
        if (featuredDiff !== 0)
            return featuredDiff;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return vendorData;
});
const getSingleVendorFromDB = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.UserModel.findById(id).lean();
    if (user && user.role === "vendor") {
        const shop = yield shop_model_1.ShopModel.findOne({ vendorId: user._id }).lean();
        return Object.assign(Object.assign({}, user), { shop });
    }
    const result = yield vendor_model_1.VendorModel.findById(id);
    return result;
});
const deleteVendorFromDB = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const shops = yield shop_model_1.ShopModel.find({ vendorId: id }).select("_id").lean();
    const shopIds = shops.map((s) => s._id);
    if (shopIds.length > 0) {
        yield product_model_1.ProductModel.deleteMany({ shopId: { $in: shopIds } });
        yield shop_model_1.ShopModel.deleteMany({ vendorId: id });
    }
    const deletedUser = yield user_model_1.UserModel.findByIdAndDelete(id);
    const deletedVendor = yield vendor_model_1.VendorModel.findByIdAndDelete(id);
    return deletedUser || deletedVendor;
});
exports.vendorServices = {
    createVendorOnDB,
    getAllVendorFromDB,
    getSingleVendorFromDB,
    deleteVendorFromDB,
};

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
exports.VendorTierServices = void 0;
const vendorTier_model_1 = require("./vendorTier.model");
const shop_model_1 = require("../shop/shop.model");
const handleAppError_1 = __importDefault(require("../../errors/handleAppError"));
const http_status_1 = __importDefault(require("http-status"));
// Auto seed initial tiers if collection is empty
const seedDefaultTiersIfEmpty = () => __awaiter(void 0, void 0, void 0, function* () {
    const count = yield vendorTier_model_1.VendorTierModel.countDocuments();
    if (count === 0) {
        const defaultTiers = [
            {
                name: "Standard Merchant",
                slug: "standard",
                description: "Lifetime free storefront for budding manufacturers and artisans",
                price: 0,
                currency: "BDT",
                maxProducts: 10,
                maxImagesPerProduct: 4,
                features: [
                    "Upload up to 10 products",
                    "4 gallery images per product",
                    "Public B2B storefront & profile",
                    "Standard inquiry reception",
                ],
                hasFeaturedShop: false,
                hasFeaturedProducts: false,
                hasBusinessAnalytics: false,
                hasPriorityListing: false,
                badgeIcon: "🥉",
                displayOrder: 1,
                isActive: true,
            },
            {
                name: "Verified Gold Supplier",
                slug: "gold",
                description: "One-time registration for established factories and wholesale traders",
                price: 2500,
                currency: "BDT",
                maxProducts: 50,
                maxImagesPerProduct: 8,
                features: [
                    "Upload up to 50 products",
                    "8 gallery images per product",
                    "Verified Gold Supplier profile badge",
                    "Access to RFQ Inquiries & Proposals",
                    "Product featured showcase eligibility",
                    "Inquiry & customer analytics access",
                ],
                hasFeaturedShop: true,
                hasFeaturedProducts: true,
                hasBusinessAnalytics: true,
                hasPriorityListing: false,
                badgeIcon: "🥇",
                displayOrder: 2,
                isActive: true,
            },
            {
                name: "Platinum Industrialist",
                slug: "platinum",
                description: "Lifetime VIP tier for high-capacity manufacturers and export houses",
                price: 6000,
                currency: "BDT",
                maxProducts: 200,
                maxImagesPerProduct: 12,
                features: [
                    "Upload up to 200 products",
                    "12 gallery images per product",
                    "Priority top placement in search and directory",
                    "Featured factory showcase on Homepage",
                    "VIP Platinum Verified badge",
                    "Unlimited buyer lead inquiries",
                    "Dedicated B2B account support",
                ],
                hasFeaturedShop: true,
                hasFeaturedProducts: true,
                hasBusinessAnalytics: true,
                hasPriorityListing: true,
                badgeIcon: "👑",
                displayOrder: 3,
                isActive: true,
            },
        ];
        yield vendorTier_model_1.VendorTierModel.insertMany(defaultTiers);
    }
});
const getAllTiers = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (onlyActive = false) {
    yield seedDefaultTiersIfEmpty();
    const filter = onlyActive ? { isActive: true } : {};
    return yield vendorTier_model_1.VendorTierModel.find(filter).sort({ displayOrder: 1, createdAt: 1 });
});
const getTierById = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const tier = yield vendorTier_model_1.VendorTierModel.findById(id);
    if (!tier) {
        throw new handleAppError_1.default(http_status_1.default.NOT_FOUND, "Vendor tier not found");
    }
    return tier;
});
const getTierBySlug = (slug) => __awaiter(void 0, void 0, void 0, function* () {
    const tier = yield vendorTier_model_1.VendorTierModel.findOne({ slug });
    if (!tier) {
        throw new handleAppError_1.default(http_status_1.default.NOT_FOUND, `Tier '${slug}' not found`);
    }
    return tier;
});
const createTier = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const slug = payload.slug || payload.name.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
    const existing = yield vendorTier_model_1.VendorTierModel.findOne({ slug });
    if (existing) {
        throw new handleAppError_1.default(http_status_1.default.CONFLICT, `Tier with slug '${slug}' already exists`);
    }
    return yield vendorTier_model_1.VendorTierModel.create(Object.assign(Object.assign({}, payload), { slug }));
});
const updateTier = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const tier = yield vendorTier_model_1.VendorTierModel.findById(id);
    if (!tier) {
        throw new handleAppError_1.default(http_status_1.default.NOT_FOUND, "Vendor tier not found");
    }
    if (payload.slug && payload.slug !== tier.slug) {
        const existing = yield vendorTier_model_1.VendorTierModel.findOne({ slug: payload.slug });
        if (existing) {
            throw new handleAppError_1.default(http_status_1.default.CONFLICT, `Tier with slug '${payload.slug}' already exists`);
        }
    }
    const updated = yield vendorTier_model_1.VendorTierModel.findByIdAndUpdate(id, payload, { new: true });
    return updated;
});
const deleteTier = (id) => __awaiter(void 0, void 0, void 0, function* () {
    // Check if any shop is using this tier
    const tier = yield vendorTier_model_1.VendorTierModel.findById(id);
    if (!tier) {
        throw new handleAppError_1.default(http_status_1.default.NOT_FOUND, "Vendor tier not found");
    }
    const shopsUsingTier = yield shop_model_1.ShopModel.countDocuments({
        $or: [{ tier: tier.slug }, { tierId: tier._id }],
    });
    if (shopsUsingTier > 0) {
        throw new handleAppError_1.default(http_status_1.default.BAD_REQUEST, `Cannot delete tier '${tier.name}' because ${shopsUsingTier} active shop(s) are assigned to it. Deactivate the tier instead.`);
    }
    return yield vendorTier_model_1.VendorTierModel.findByIdAndDelete(id);
});
// Admin: Manually update a vendor's shop tier
const assignVendorTier = (shopId, tierSlug) => __awaiter(void 0, void 0, void 0, function* () {
    const tier = yield getTierBySlug(tierSlug);
    const shop = yield shop_model_1.ShopModel.findById(shopId);
    if (!shop) {
        throw new handleAppError_1.default(http_status_1.default.NOT_FOUND, "Shop not found");
    }
    shop.tier = tier.slug;
    shop.tierId = tier._id;
    shop.maxProductsLimit = tier.maxProducts;
    yield shop.save();
    return { shop, tier };
});
// Tier statistics for admin dashboard
const getTierStatistics = () => __awaiter(void 0, void 0, void 0, function* () {
    yield seedDefaultTiersIfEmpty();
    const tiers = yield vendorTier_model_1.VendorTierModel.find().lean();
    // Aggregate shops by tier
    const tierDistribution = yield shop_model_1.ShopModel.aggregate([
        {
            $group: {
                _id: "$tier",
                count: { $sum: 1 },
            },
        },
    ]);
    const distributionMap = {};
    tierDistribution.forEach((item) => {
        if (item._id)
            distributionMap[item._id] = item.count;
    });
    const detailedTiers = tiers.map((t) => {
        const vendorCount = distributionMap[t.slug] || 0;
        const totalRevenue = vendorCount * t.price;
        return {
            _id: t._id,
            name: t.name,
            slug: t.slug,
            price: t.price,
            currency: t.currency,
            maxProducts: t.maxProducts,
            isActive: t.isActive,
            badgeIcon: t.badgeIcon,
            vendorsCount: vendorCount,
            estimatedRevenue: totalRevenue,
        };
    });
    const totalVendorsInTiers = Object.values(distributionMap).reduce((a, b) => a + b, 0);
    const totalRevenue = detailedTiers.reduce((acc, curr) => acc + curr.estimatedRevenue, 0);
    return {
        totalTiers: tiers.length,
        activeTiers: tiers.filter((t) => t.isActive).length,
        totalVendorsInTiers,
        totalRegistrationRevenue: totalRevenue,
        tiers: detailedTiers,
    };
});
exports.VendorTierServices = {
    getAllTiers,
    getTierById,
    getTierBySlug,
    createTier,
    updateTier,
    deleteTier,
    assignVendorTier,
    getTierStatistics,
    seedDefaultTiersIfEmpty,
};

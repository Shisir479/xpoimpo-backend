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
exports.dashboardService = void 0;
const dashboard_model_1 = require("./dashboard.model");
// Create
const createDashboard = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield dashboard_model_1.DashboardModel.create(payload);
    return result;
});
// Get all
const getAllDashboards = () => __awaiter(void 0, void 0, void 0, function* () {
    return yield dashboard_model_1.DashboardModel.find()
        .populate("summary")
        .populate("orderStatus")
        .populate("recentOrders")
        .populate("salesHistory")
        .populate("popularProducts")
        .populate("lowStockProducts")
        .populate("topCategoryWithProducts")
        .populate("withdrawals")
        .populate("attributes")
        .populate("taxes")
        .populate("shippings")
        .populate("orders")
        .populate("transactions")
        .populate("faqs")
        .populate("users")
        .populate("vendors")
        .populate("customers")
        .populate("coupons");
});
// Get single
const getDashboardById = (id) => __awaiter(void 0, void 0, void 0, function* () {
    return yield dashboard_model_1.DashboardModel.findById(id).populate([
        "summary",
        "orderStatus",
        "recentOrders",
        "salesHistory",
        "popularProducts",
        "lowStockProducts",
        "topCategoryWithProducts",
        "withdrawals",
        "attributes",
        "taxes",
        "shippings",
        "orders",
        "transactions",
        "faqs",
        "users",
        "vendors",
        "customers",
        "coupons",
    ]);
});
// Update
const updateDashboard = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    return yield dashboard_model_1.DashboardModel.findByIdAndUpdate(id, payload, { new: true });
});
// Delete
const deleteDashboard = (id) => __awaiter(void 0, void 0, void 0, function* () {
    return yield dashboard_model_1.DashboardModel.findByIdAndDelete(id);
});
const user_model_1 = require("../user/user.model");
const product_model_1 = require("../product/product.model");
const shop_model_1 = require("../shop/shop.model");
const rfq_model_1 = require("../rfq/rfq.model");
const getB2BDashboardSummary = (query) => __awaiter(void 0, void 0, void 0, function* () {
    const { startDate, endDate } = query;
    // Date filter for created records if provided
    const dateFilter = {};
    if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        dateFilter.createdAt = { $gte: start, $lte: end };
    }
    else if (startDate) {
        const start = new Date(startDate);
        dateFilter.createdAt = { $gte: start };
    }
    else if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        dateFilter.createdAt = { $lte: end };
    }
    // 1. PRODUCT STATISTICS
    const totalProducts = yield product_model_1.ProductModel.countDocuments(dateFilter);
    const publishedProducts = yield product_model_1.ProductModel.countDocuments(Object.assign(Object.assign({}, dateFilter), { "description.status": "publish" }));
    const draftProducts = yield product_model_1.ProductModel.countDocuments(Object.assign(Object.assign({}, dateFilter), { "description.status": "draft" }));
    const pendingProducts = yield product_model_1.ProductModel.countDocuments(Object.assign(Object.assign({}, dateFilter), { "description.status": { $in: ["pending", "pending-approval", "inactive"] } }));
    const rejectedProducts = yield product_model_1.ProductModel.countDocuments(Object.assign(Object.assign({}, dateFilter), { "description.status": "rejected" }));
    // 2. VENDOR STATISTICS & TIERS
    const totalVendors = yield user_model_1.UserModel.countDocuments(Object.assign(Object.assign({}, dateFilter), { role: "vendor" }));
    const activeShops = yield shop_model_1.ShopModel.countDocuments(Object.assign(Object.assign({}, dateFilter), { status: { $in: ["active", "pending"] } }));
    // Dynamic Tier Summary
    const { VendorTierModel } = require("../vendorTier/vendorTier.model");
    const tiersCount = yield VendorTierModel.countDocuments();
    const activeTiersCount = yield VendorTierModel.countDocuments({ isActive: true });
    // 3. BUYER STATISTICS
    const totalBuyers = yield user_model_1.UserModel.countDocuments(Object.assign(Object.assign({}, dateFilter), { role: { $in: ["buyer", "customer"] } }));
    // 4. INQUIRY (RFQ) STATISTICS
    const totalInquiries = yield rfq_model_1.RFQModel.countDocuments(dateFilter);
    const newInquiries = yield rfq_model_1.RFQModel.countDocuments(Object.assign(Object.assign({}, dateFilter), { status: "open", proposalsCount: 0 }));
    const pendingInquiries = yield rfq_model_1.RFQModel.countDocuments(Object.assign(Object.assign({}, dateFilter), { status: { $in: ["open", "in-negotiation"] } }));
    const respondedInquiries = yield rfq_model_1.RFQModel.countDocuments(Object.assign(Object.assign({}, dateFilter), { $or: [
            { status: "closed" },
            { proposalsCount: { $gt: 0 } },
        ] }));
    // 5. CHARTS ANALYTICS
    // Determine grouping format based on date range duration
    let dateFormat = "%Y-%m";
    if (startDate && endDate) {
        const diffDays = Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 3600 * 24));
        if (diffDays <= 2) {
            dateFormat = "%H:00"; // Hourly for daily
        }
        else if (diffDays <= 31) {
            dateFormat = "%Y-%m-%d"; // Daily for weekly/monthly
        }
    }
    // 5.1 Inquiry Analytics (Grouped by Date Format)
    const inquiryAnalytics = yield rfq_model_1.RFQModel.aggregate([
        ...(Object.keys(dateFilter).length > 0 ? [{ $match: dateFilter }] : []),
        {
            $group: {
                _id: {
                    $dateToString: { format: dateFormat, date: "$createdAt" },
                },
                inquiries: { $sum: 1 },
                proposals: { $sum: "$proposalsCount" },
            },
        },
        { $sort: { _id: 1 } },
        { $limit: 30 },
    ]);
    // 5.2 Vendor Registration Growth
    const vendorGrowth = yield user_model_1.UserModel.aggregate([
        {
            $match: Object.assign({ role: "vendor" }, (dateFilter.createdAt ? { createdAt: dateFilter.createdAt } : {})),
        },
        {
            $group: {
                _id: {
                    $dateToString: { format: dateFormat, date: "$createdAt" },
                },
                vendors: { $sum: 1 },
            },
        },
        { $sort: { _id: 1 } },
        { $limit: 30 },
    ]);
    // 5.3 Product Status Distribution
    const productDistribution = [
        { name: "Published", count: publishedProducts, color: "#10B981" },
        { name: "Draft", count: draftProducts, color: "#6B7280" },
        { name: "Pending", count: pendingProducts, color: "#F59E0B" },
        { name: "Rejected", count: rejectedProducts, color: "#EF4444" },
    ];
    // 6. RECENT ACTIVITY LISTS
    // 6.1 Recent Inquiries (populated with buyer and proposals)
    const recentInquiries = yield rfq_model_1.RFQModel.find(dateFilter)
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("buyerId", "name email contactNo")
        .populate("proposals.vendorId", "name email")
        .populate("proposals.shopId", "basicInfo.name")
        .lean();
    const formattedInquiries = recentInquiries.map((rfq) => {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j;
        const buyerName = ((_a = rfq.buyerId) === null || _a === void 0 ? void 0 : _a.name) || "Direct Buyer";
        const productName = rfq.title || "Bulk Sourcing Inquiry";
        const vendorName = ((_e = (_d = (_c = (_b = rfq.proposals) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.shopId) === null || _d === void 0 ? void 0 : _d.basicInfo) === null || _e === void 0 ? void 0 : _e.name) ||
            ((_h = (_g = (_f = rfq.proposals) === null || _f === void 0 ? void 0 : _f[0]) === null || _g === void 0 ? void 0 : _g.vendorId) === null || _h === void 0 ? void 0 : _h.name) ||
            "Multiple Vendors (Open)";
        const inquiryDate = rfq.createdAt ? new Date(rfq.createdAt).toISOString() : new Date().toISOString();
        const status = rfq.status === "open" ? "New" : (rfq.status === "in-negotiation" ? "In Discussion" : "Responded");
        return {
            id: (_j = rfq._id) === null || _j === void 0 ? void 0 : _j.toString(),
            buyerName,
            productName,
            vendorName,
            inquiryDate,
            status,
            quantity: `${rfq.quantity || 1} ${rfq.unit || 'pcs'}`,
        };
    });
    // 6.2 Recent Vendor Registrations
    const recentVendors = yield shop_model_1.ShopModel.find(dateFilter)
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("vendorId", "name email contactNo")
        .lean();
    const formattedVendors = recentVendors.map((shop) => {
        var _a, _b, _c;
        return ({
            id: (_a = shop._id) === null || _a === void 0 ? void 0 : _a.toString(),
            vendorName: ((_b = shop.vendorId) === null || _b === void 0 ? void 0 : _b.name) || "Vendor User",
            companyName: ((_c = shop.basicInfo) === null || _c === void 0 ? void 0 : _c.name) || "Registered Enterprise",
            registrationDate: shop.createdAt ? new Date(shop.createdAt).toISOString() : new Date().toISOString(),
            status: shop.status === "active" ? "Active" : "Onboarded",
            tier: shop.tier || "silver",
        });
    });
    // 6.3 Recently Added Products
    const recentProducts = yield product_model_1.ProductModel.find(dateFilter)
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("shopId", "basicInfo.name")
        .populate("brandAndCategories.categories", "name")
        .lean();
    const formattedProducts = recentProducts.map((prod) => {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j;
        return ({
            id: (_a = prod._id) === null || _a === void 0 ? void 0 : _a.toString(),
            productName: ((_b = prod.description) === null || _b === void 0 ? void 0 : _b.name) || "Product Item",
            vendorName: ((_d = (_c = prod.shopId) === null || _c === void 0 ? void 0 : _c.basicInfo) === null || _d === void 0 ? void 0 : _d.name) || "Platform Verified",
            category: ((_g = (_f = (_e = prod.brandAndCategories) === null || _e === void 0 ? void 0 : _e.categories) === null || _f === void 0 ? void 0 : _f[0]) === null || _g === void 0 ? void 0 : _g.name) || "General Goods",
            createdDate: prod.createdAt ? new Date(prod.createdAt).toISOString() : new Date().toISOString(),
            productStatus: ((_h = prod.description) === null || _h === void 0 ? void 0 : _h.status) || "draft",
            moq: ((_j = prod.productInfo) === null || _j === void 0 ? void 0 : _j.moq) || 1,
            featuredImg: prod.featuredImg || "",
        });
    });
    // Tier breakdown (Qty & Value) filtered by dateFilter
    const allTiersList = yield VendorTierModel.find().lean();
    const tierPriceMap = {};
    allTiersList.forEach((t) => {
        if (t.slug)
            tierPriceMap[String(t.slug).toLowerCase()] = Number(t.price || 0);
    });
    const shopsByTier = yield shop_model_1.ShopModel.aggregate([
        { $match: dateFilter },
        { $group: { _id: { $toLower: { $ifNull: ["$tier", "silver"] } }, count: { $sum: 1 } } },
    ]);
    const tierQty = { silver: 0, gold: 0, platinum: 0 };
    shopsByTier.forEach((s) => {
        const k = String(s._id || "silver").toLowerCase();
        tierQty[k] = (tierQty[k] || 0) + Number(s.count || 0);
    });
    return {
        products: {
            total: totalProducts,
            published: publishedProducts,
            pending: pendingProducts,
            draft: draftProducts,
            rejected: rejectedProducts,
        },
        vendors: {
            total: totalVendors,
            active: activeShops,
            totalTiers: tiersCount,
            activeTiers: activeTiersCount,
            tierQty: {
                silver: tierQty.silver || 0,
                gold: tierQty.gold || 0,
                platinum: tierQty.platinum || 0,
            },
            tierValue: {
                silver: (tierQty.silver || 0) * (tierPriceMap.silver || 0),
                gold: (tierQty.gold || 0) * (tierPriceMap.gold || 0),
                platinum: (tierQty.platinum || 0) * (tierPriceMap.platinum || 0),
            },
        },
        buyers: {
            total: totalBuyers,
        },
        inquiries: {
            total: totalInquiries,
            new: newInquiries,
            pending: pendingInquiries,
            responded: respondedInquiries,
        },
        charts: {
            inquiryAnalytics,
            vendorGrowth,
            productDistribution,
        },
        recentActivities: {
            recentInquiries: formattedInquiries,
            recentVendors: formattedVendors,
            recentProducts: formattedProducts,
        },
    };
});
const getUserDashboardStats = (email) => __awaiter(void 0, void 0, void 0, function* () {
    if (!email) {
        return {
            totalRfqs: 0,
            openRfqs: 0,
            totalQuotesReceived: 0,
            recentRfqs: [],
        };
    }
    const user = yield user_model_1.UserModel.findOne({ email }).lean();
    if (!user) {
        return {
            totalRfqs: 0,
            openRfqs: 0,
            totalQuotesReceived: 0,
            recentRfqs: [],
        };
    }
    const rfqs = yield rfq_model_1.RFQModel.find({ buyerId: user._id })
        .sort({ createdAt: -1 })
        .lean();
    const totalRfqs = rfqs.length;
    const openRfqs = rfqs.filter((r) => r.status === "open").length;
    const totalQuotesReceived = rfqs.reduce((sum, r) => sum + (r.proposalsCount || 0), 0);
    return {
        user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
        totalRfqs,
        openRfqs,
        totalQuotesReceived,
        recentRfqs: rfqs.slice(0, 5),
    };
});
exports.dashboardService = {
    createDashboard,
    getAllDashboards,
    getDashboardById,
    updateDashboard,
    deleteDashboard,
    getUserDashboardStats,
    getB2BDashboardSummary,
};

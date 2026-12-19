import { DashboardModel } from "./dashboard.model";
import { TDashboard } from "./dashboard.interface";

// Create
const createDashboard = async (payload: TDashboard) => {
  const result = await DashboardModel.create(payload);
  return result;
};

// Get all
const getAllDashboards = async () => {
  return await DashboardModel.find()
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
};

// Get single
const getDashboardById = async (id: string) => {
  return await DashboardModel.findById(id).populate([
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
};

// Update
const updateDashboard = async (id: string, payload: Partial<TDashboard>) => {
  return await DashboardModel.findByIdAndUpdate(id, payload, { new: true });
};

// Delete
const deleteDashboard = async (id: string) => {
  return await DashboardModel.findByIdAndDelete(id);
};

import { UserModel } from "../user/user.model";
import { ProductModel } from "../product/product.model";
import { ShopModel } from "../shop/shop.model";
import { RFQModel } from "../rfq/rfq.model";

const getB2BDashboardSummary = async (query: { startDate?: string; endDate?: string }) => {
  const { startDate, endDate } = query;
  
  // Date filter for created records if provided
  const dateFilter: any = {};
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    dateFilter.createdAt = { $gte: start, $lte: end };
  } else if (startDate) {
    const start = new Date(startDate);
    dateFilter.createdAt = { $gte: start };
  } else if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    dateFilter.createdAt = { $lte: end };
  }

  // 1. PRODUCT STATISTICS
  const totalProducts = await ProductModel.countDocuments(dateFilter);
  const publishedProducts = await ProductModel.countDocuments({
    ...dateFilter,
    "description.status": "publish",
  });
  const draftProducts = await ProductModel.countDocuments({
    ...dateFilter,
    "description.status": "draft",
  });
  const pendingProducts = await ProductModel.countDocuments({
    ...dateFilter,
    "description.status": { $in: ["pending", "pending-approval", "inactive"] },
  });
  const rejectedProducts = await ProductModel.countDocuments({
    ...dateFilter,
    "description.status": "rejected",
  });

  // 2. VENDOR STATISTICS & TIERS
  const totalVendors = await UserModel.countDocuments({
    ...dateFilter,
    role: "vendor",
  });
  const activeShops = await ShopModel.countDocuments({
    ...dateFilter,
    status: { $in: ["active", "pending"] },
  });

  // Dynamic Tier Summary
  const { VendorTierModel } = require("../vendorTier/vendorTier.model");
  const tiersCount = await VendorTierModel.countDocuments();
  const activeTiersCount = await VendorTierModel.countDocuments({ isActive: true });

  // 3. BUYER STATISTICS
  const totalBuyers = await UserModel.countDocuments({
    ...dateFilter,
    role: { $in: ["buyer", "customer"] },
  });

  // 4. INQUIRY (RFQ) STATISTICS
  const totalInquiries = await RFQModel.countDocuments(dateFilter);
  const newInquiries = await RFQModel.countDocuments({
    ...dateFilter,
    status: "open",
    proposalsCount: 0,
  });
  const pendingInquiries = await RFQModel.countDocuments({
    ...dateFilter,
    status: { $in: ["open", "in-negotiation"] },
  });
  const respondedInquiries = await RFQModel.countDocuments({
    ...dateFilter,
    $or: [
      { status: "closed" },
      { proposalsCount: { $gt: 0 } },
    ],
  });

  // 5. CHARTS ANALYTICS
  // Determine grouping format based on date range duration
  let dateFormat = "%Y-%m";
  if (startDate && endDate) {
    const diffDays = Math.ceil(
      (new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 3600 * 24)
    );
    if (diffDays <= 2) {
      dateFormat = "%H:00"; // Hourly for daily
    } else if (diffDays <= 31) {
      dateFormat = "%Y-%m-%d"; // Daily for weekly/monthly
    }
  }

  // 5.1 Inquiry Analytics (Grouped by Date Format)
  const inquiryAnalytics = await RFQModel.aggregate([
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
  const vendorGrowth = await UserModel.aggregate([
    {
      $match: {
        role: "vendor",
        ...(dateFilter.createdAt ? { createdAt: dateFilter.createdAt } : {}),
      },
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
  const recentInquiries = await RFQModel.find(dateFilter)
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("buyerId", "name email contactNo")
    .populate("proposals.vendorId", "name email")
    .populate("proposals.shopId", "basicInfo.name")
    .lean();

  const formattedInquiries = recentInquiries.map((rfq: any) => {
    const buyerName = rfq.buyerId?.name || "Direct Buyer";
    const productName = rfq.title || "Bulk Sourcing Inquiry";
    const vendorName =
      rfq.proposals?.[0]?.shopId?.basicInfo?.name ||
      rfq.proposals?.[0]?.vendorId?.name ||
      "Multiple Vendors (Open)";
    const inquiryDate = rfq.createdAt ? new Date(rfq.createdAt).toISOString() : new Date().toISOString();
    const status = rfq.status === "open" ? "New" : (rfq.status === "in-negotiation" ? "In Discussion" : "Responded");

    return {
      id: rfq._id?.toString(),
      buyerName,
      productName,
      vendorName,
      inquiryDate,
      status,
      quantity: `${rfq.quantity || 1} ${rfq.unit || 'pcs'}`,
    };
  });

  // 6.2 Recent Vendor Registrations
  const recentVendors = await ShopModel.find(dateFilter)
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("vendorId", "name email contactNo")
    .lean();

  const formattedVendors = recentVendors.map((shop: any) => ({
    id: shop._id?.toString(),
    vendorName: shop.vendorId?.name || "Vendor User",
    companyName: shop.basicInfo?.name || "Registered Enterprise",
    registrationDate: shop.createdAt ? new Date(shop.createdAt).toISOString() : new Date().toISOString(),
    status: shop.status === "active" ? "Active" : "Onboarded",
    tier: shop.tier || "silver",
  }));

  // 6.3 Recently Added Products
  const recentProducts = await ProductModel.find(dateFilter)
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("shopId", "basicInfo.name")
    .populate("brandAndCategories.categories", "name")
    .lean();

  const formattedProducts = recentProducts.map((prod: any) => ({
    id: prod._id?.toString(),
    productName: prod.description?.name || "Product Item",
    vendorName: (prod.shopId as any)?.basicInfo?.name || "Platform Verified",
    category: (prod.brandAndCategories?.categories as any)?.[0]?.name || "General Goods",
    createdDate: prod.createdAt ? new Date(prod.createdAt).toISOString() : new Date().toISOString(),
    productStatus: prod.description?.status || "draft",
    moq: prod.productInfo?.moq || 1,
    featuredImg: prod.featuredImg || "",
  }));

  // Tier breakdown (Qty & Value) filtered by dateFilter
  const allTiersList = await VendorTierModel.find().lean();
  const tierPriceMap: Record<string, number> = {};
  allTiersList.forEach((t: any) => {
    if (t.slug) tierPriceMap[String(t.slug).toLowerCase()] = Number(t.price || 0);
  });

  const shopsByTier = await ShopModel.aggregate([
    { $match: dateFilter },
    { $group: { _id: { $toLower: { $ifNull: ["$tier", "silver"] } }, count: { $sum: 1 } } },
  ]);
  const tierQty: Record<string, number> = { silver: 0, gold: 0, platinum: 0 };
  shopsByTier.forEach((s: any) => {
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
};

const getUserDashboardStats = async (email: string) => {
  if (!email) {
    return {
      totalRfqs: 0,
      openRfqs: 0,
      totalQuotesReceived: 0,
      recentRfqs: [],
    };
  }

  const user = await UserModel.findOne({ email }).lean();
  if (!user) {
    return {
      totalRfqs: 0,
      openRfqs: 0,
      totalQuotesReceived: 0,
      recentRfqs: [],
    };
  }

  const rfqs = await RFQModel.find({ buyerId: user._id })
    .sort({ createdAt: -1 })
    .lean();
  const totalRfqs = rfqs.length;
  const openRfqs = rfqs.filter((r) => r.status === "open").length;
  const totalQuotesReceived = rfqs.reduce(
    (sum, r) => sum + (r.proposalsCount || 0),
    0
  );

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
};

export const dashboardService = {
  createDashboard,
  getAllDashboards,
  getDashboardById,
  updateDashboard,
  deleteDashboard,
  getUserDashboardStats,
  getB2BDashboardSummary,
};

import { VendorTierModel, TVendorTier } from "./vendorTier.model";
import { ShopModel } from "../shop/shop.model";
import AppError from "../../errors/handleAppError";
import httpStatus from "http-status";

// Auto seed initial tiers if collection is empty
const seedDefaultTiersIfEmpty = async () => {
  const count = await VendorTierModel.countDocuments();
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
    await VendorTierModel.insertMany(defaultTiers);
  }
};

const getAllTiers = async (onlyActive = false) => {
  await seedDefaultTiersIfEmpty();
  const filter = onlyActive ? { isActive: true } : {};
  return await VendorTierModel.find(filter).sort({ displayOrder: 1, createdAt: 1 });
};

const getTierById = async (id: string) => {
  const tier = await VendorTierModel.findById(id);
  if (!tier) {
    throw new AppError(httpStatus.NOT_FOUND, "Vendor tier not found");
  }
  return tier;
};

const getTierBySlug = async (slug: string) => {
  const tier = await VendorTierModel.findOne({ slug });
  if (!tier) {
    throw new AppError(httpStatus.NOT_FOUND, `Tier '${slug}' not found`);
  }
  return tier;
};

const createTier = async (payload: TVendorTier) => {
  const slug = payload.slug || payload.name.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
  const existing = await VendorTierModel.findOne({ slug });
  if (existing) {
    throw new AppError(httpStatus.CONFLICT, `Tier with slug '${slug}' already exists`);
  }
  return await VendorTierModel.create({ ...payload, slug });
};

const updateTier = async (id: string, payload: Partial<TVendorTier>) => {
  const tier = await VendorTierModel.findById(id);
  if (!tier) {
    throw new AppError(httpStatus.NOT_FOUND, "Vendor tier not found");
  }

  if (payload.slug && payload.slug !== tier.slug) {
    const existing = await VendorTierModel.findOne({ slug: payload.slug });
    if (existing) {
      throw new AppError(httpStatus.CONFLICT, `Tier with slug '${payload.slug}' already exists`);
    }
  }

  const updated = await VendorTierModel.findByIdAndUpdate(id, payload, { new: true });
  return updated;
};

const deleteTier = async (id: string) => {
  // Check if any shop is using this tier
  const tier = await VendorTierModel.findById(id);
  if (!tier) {
    throw new AppError(httpStatus.NOT_FOUND, "Vendor tier not found");
  }

  const shopsUsingTier = await ShopModel.countDocuments({
    $or: [{ tier: tier.slug }, { tierId: tier._id }],
  });

  if (shopsUsingTier > 0) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Cannot delete tier '${tier.name}' because ${shopsUsingTier} active shop(s) are assigned to it. Deactivate the tier instead.`
    );
  }

  return await VendorTierModel.findByIdAndDelete(id);
};

// Admin: Manually update a vendor's shop tier
const assignVendorTier = async (shopId: string, tierSlug: string) => {
  const tier = await getTierBySlug(tierSlug);
  const shop = await ShopModel.findById(shopId);
  if (!shop) {
    throw new AppError(httpStatus.NOT_FOUND, "Shop not found");
  }

  shop.tier = tier.slug;
  (shop as any).tierId = tier._id;
  shop.maxProductsLimit = tier.maxProducts;
  await shop.save();

  return { shop, tier };
};

// Tier statistics for admin dashboard
const getTierStatistics = async () => {
  await seedDefaultTiersIfEmpty();
  const tiers = await VendorTierModel.find().lean();
  
  // Aggregate shops by tier
  const tierDistribution = await ShopModel.aggregate([
    {
      $group: {
        _id: "$tier",
        count: { $sum: 1 },
      },
    },
  ]);

  const distributionMap: Record<string, number> = {};
  tierDistribution.forEach((item) => {
    if (item._id) distributionMap[item._id] = item.count;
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
};

export const VendorTierServices = {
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

import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import httpStatus from "http-status";
import { UserModel } from "../user/user.model";
import { ShopModel } from "../shop/shop.model";
import { SubscriptionPlanModel } from "../subscription/subscription.model";
import AppError from "../../errors/handleAppError";

// 1. Register B2B Buyer
const registerBuyer = catchAsync(async (req: Request, res: Response) => {
  const {
    name,
    email,
    password,
    contactNo,
    companyName,
    buyerCategory,
    businessType,
    designation,
    address,
    country,
    countryCode,
    countryFlag,
  } = req.body;

  const resolvedCountry = (country || address?.country || "").trim();
  const resolvedCountryCode = (countryCode || "").trim().toLowerCase();
  const resolvedCountryFlag = (
    countryFlag ||
    (resolvedCountryCode ? `https://flagcdn.com/w40/${resolvedCountryCode}.png` : "")
  ).trim();

  if (!resolvedCountry || (!resolvedCountryFlag && !resolvedCountryCode)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Buyer country name and country flag are required!"
    );
  }

  const existing = await UserModel.findOne({
    $or: [{ email }, { contactNo }],
  });

  if (existing) {
    throw new AppError(httpStatus.BAD_REQUEST, "Email or phone number already registered");
  }

  const user = await UserModel.create({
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
    address: {
      ...(address || {}),
      country: resolvedCountry,
    },
    auths: [{ provider: "email", providerId: email }],
  });

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "B2B Buyer registered successfully",
    data: user,
  });
});

import { VendorTierModel } from "../vendorTier/vendorTier.model";
import { VendorTierServices } from "../vendorTier/vendorTier.service";

// 2. Register Vendor & Auto-create Shop with chosen Dynamic Tier
const registerVendor = catchAsync(async (req: Request, res: Response) => {
  let body = req.body;
  if (typeof body.data === "string") {
    try {
      body = { ...body, ...JSON.parse(body.data) };
    } catch {
      // keep body as is
    }
  }

  const {
    name,
    email,
    password,
    contactNo,
    shopName,
    category,
    tier: requestedTier,
    address,
    transactionId,
    paymentMethod,
    logoUrl,
  } = body;

  const files = req.files as Record<string, Express.Multer.File[]> | undefined;
  const uploadedLogo =
    files?.logo?.[0]?.path ||
    (req.file as any)?.path ||
    logoUrl ||
    "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=400&auto=format&fit=crop";
  const uploadedCover = files?.coverImage?.[0]?.path || "";

  const existing = await UserModel.findOne({
    $or: [{ email }, { contactNo }],
  });

  if (existing) {
    throw new AppError(httpStatus.BAD_REQUEST, "Email or phone number already registered");
  }

  // Ensure default tiers exist in DB
  await VendorTierServices.seedDefaultTiersIfEmpty();

  // Find dynamic tier
  const tierDoc = await VendorTierModel.findOne({
    $or: [{ slug: requestedTier }, { name: requestedTier }],
  });

  const tierSlug = tierDoc?.slug || "standard";
  const tierName = tierDoc?.name || "Standard Merchant";
  const maxProducts = tierDoc?.maxProducts || 10;
  const maxImages = tierDoc?.maxImagesPerProduct || 5;
  const price = tierDoc?.price || 0;

  // 1. Create Vendor User
  const vendor = await UserModel.create({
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

  let parsedAddress: Record<string, any> = {};
  if (typeof address === "string") {
    try {
      parsedAddress = JSON.parse(address);
    } catch {
      parsedAddress = { district: address };
    }
  } else if (address && typeof address === "object") {
    parsedAddress = address;
  }

  const resolvedCity =
    parsedAddress?.city || parsedAddress?.district || "New York";
  const resolvedState =
    parsedAddress?.state || parsedAddress?.district || "NY";
  const resolvedCountry = parsedAddress?.country || "United States";
  const resolvedStreet = parsedAddress?.streetAddress || "Market Street";
  const resolvedZip = parsedAddress?.zip || "10001";

  const shop = await ShopModel.create({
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
    tierId: tierDoc?._id,
    maxProductsLimit: maxProducts,
    maxImagesLimit: maxImages,
    isFeaturedShop: tierDoc?.hasFeaturedShop || false,
    hasPriorityListing: tierDoc?.hasPriorityListing || false,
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

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: `Congratulations! Vendor registered and ${tierName} lifetime storefront created successfully!`,
    data: {
      vendor,
      shop,
    },
  });
});

// 3. Super Admin: Export All Buyers / Vendors as CSV / Excel / Word-Ready Format
const exportUsersData = catchAsync(async (req: Request, res: Response) => {
  const { role } = req.query; // "customer" (buyers) or "vendor"

  const filter: any = {};
  if (role) filter.role = role;

  const users = await UserModel.find(filter)
    .select("name email contactNo role companyName buyerCategory designation country countryFlag address status createdAt")
    .sort("-createdAt");

  // Format as clean tabular JSON for download/Excel export
  const exportData = users.map((u: any, i) => ({
    "SL": i + 1,
    "Name": u.name,
    "Email": u.email || "N/A",
    "Contact No": u.contactNo || "N/A",
    "Role": u.role === "vendor" ? "Vendor / Merchant" : "Buyer / Customer",
    "Company / Store": u.companyName || "N/A",
    "Designation": u.designation || "N/A",
    "Category": u.buyerCategory || "N/A",
    "Country": u.country || u.address?.country || "N/A",
    "Account Status": u.status,
    "Registered Date": u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "N/A",
  }));

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Users data prepared for download",
    data: exportData,
  });
});

export const B2BAuthControllers = {
  registerBuyer,
  registerVendor,
  exportUsersData,
};

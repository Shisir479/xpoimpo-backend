import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import httpStatus from "http-status";
import { LeadPackageModel } from "./leadPackage.model";
import { LeadAssignmentModel } from "./leadAssignment.model";
import { UserModel } from "../user/user.model";
import { ShopModel } from "../shop/shop.model";
import AppError from "../../errors/handleAppError";

// Admin: Collect buyers & create lead package
const createLeadBundle = catchAsync(async (req: Request, res: Response) => {
  const { title, category, description, buyerCategory, tierAccess } = req.body;

  let buyerIds = req.body.buyers;
  if (!buyerIds || buyerIds.length === 0) {
    const buyers = await UserModel.find({
      role: "customer",
      ...(buyerCategory ? { buyerCategory } : {}),
    }).select("_id");
    buyerIds = buyers.map((b) => b._id);
  }

  const result = await LeadPackageModel.create({
    title,
    category,
    description,
    buyers: buyerIds,
    tierAccess: tierAccess || ["platinum", "gold"],
  });

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Verified buyer lead package created successfully",
    data: result,
  });
});

// Admin: View all lead packages with assignment counts
const getAllLeadsForAdmin = catchAsync(async (req: Request, res: Response) => {
  const packages = await LeadPackageModel.find()
    .populate("buyers", "name email contactNo companyName buyerCategory address")
    .sort("-createdAt");

  const assignments = await LeadAssignmentModel.find()
    .populate("vendorId", "name email")
    .populate("shopId", "basicInfo");

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Lead packages and assignment audit logs fetched",
    data: {
      packages,
      assignments,
    },
  });
});

// Vendor: Get leads accessible to their subscription tier & download tracking
const getVendorAccessibleLeads = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as any;
  const shop = await ShopModel.findOne({ vendorId: user?._id });

  if (!shop) {
    throw new AppError(httpStatus.NOT_FOUND, "Shop not found for this vendor");
  }

  const currentTier = shop.tier || "silver";

  if (currentTier === "silver") {
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Silver merchants have no free buyer lead access. Upgrade to Gold or Platinum.",
      data: {
        currentTier,
        leads: [],
      },
    });
    return;
  }

  const leads = await LeadPackageModel.find({
    isActive: true,
    tierAccess: currentTier,
  }).populate("buyers", "name companyName buyerCategory address");

  const myDownloads = await LeadAssignmentModel.find({ shopId: shop._id });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Accessible buyer leads fetched for vendor",
    data: {
      currentTier,
      leads,
      downloadedPackageIds: myDownloads.map((d) => d.leadPackageId),
    },
  });
});

// Vendor / Admin: Record Download and Fetch Full Lead Data for PDF
const downloadLeadPackagePDF = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as any;
  const { id } = req.params;

  const leadPackage = await LeadPackageModel.findById(id).populate(
    "buyers",
    "name email contactNo companyName buyerCategory address"
  );

  if (!leadPackage) {
    throw new AppError(httpStatus.NOT_FOUND, "Lead package not found");
  }

  // If vendor, check quota and track assignment
  if (user?.role === "vendor") {
    const shop = await ShopModel.findOne({ vendorId: user._id });
    if (!shop) {
      throw new AppError(httpStatus.NOT_FOUND, "Shop not found");
    }

    if (!leadPackage.tierAccess.includes(shop.tier as any)) {
      throw new AppError(
        httpStatus.FORBIDDEN,
        `Your ${shop.tier?.toUpperCase()} plan does not have access to this lead package.`
      );
    }

    // Deduplicate: track if not downloaded yet
    const alreadyDownloaded = await LeadAssignmentModel.findOne({
      leadPackageId: leadPackage._id,
      shopId: shop._id,
    });

    if (!alreadyDownloaded) {
      await LeadAssignmentModel.create({
        leadPackageId: leadPackage._id,
        vendorId: user._id,
        shopId: shop._id,
        tierAtDownload: shop.tier,
        ipAddress: req.ip,
      });
    }
  }

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Lead package PDF data prepared and download tracked",
    data: leadPackage,
  });
});

export const LeadControllers = {
  createLeadBundle,
  getAllLeadsForAdmin,
  getVendorAccessibleLeads,
  downloadLeadPackagePDF,
};

import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import httpStatus from "http-status";
import { RFQModel } from "./rfq.model";
import { ShopModel } from "../shop/shop.model";
import { VendorTierModel } from "../vendorTier/vendorTier.model";
import AppError from "../../errors/handleAppError";

// Create RFQ / Timeline Post (by B2B Buyer or Customer)
const createRFQ = catchAsync(async (req: Request, res: Response) => {
  const buyerId =
    (req.user as any)?._id ||
    (req.user as any)?.userId ||
    req.body.buyerId;
  const payload = { ...req.body, buyerId };
  const result = await RFQModel.create(payload);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Inquiry / RFQ posted on timeline successfully!",
    data: result,
  });
});

// Get Timeline Posts (Filter for Platinum & Gold vendors or Admin)
const getTimelinePosts = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as any;
  
  let hideBuyerInfo = false;
  if (user?.role === "vendor") {
    const shop = await ShopModel.findOne({ vendorId: user._id || user.userId });
    if (shop?.tier) {
      const tierDoc = await VendorTierModel.findOne({ slug: shop.tier });
      if (tierDoc && tierDoc.canViewRfqBuyerInfo === false) {
        hideBuyerInfo = true;
      }
    }
  }

  const query: Record<string, unknown> = {};
  if (req.query.category && req.query.category !== "All") {
    query.category = req.query.category;
  }
  if (req.query.status) {
    query.status = req.query.status;
  } else {
    query.status = "open";
  }

  const result = await RFQModel.find(query)
    .populate("buyerId", "name email contactNo companyName buyerCategory image")
    .sort("-createdAt")
    .lean();

  const finalData = hideBuyerInfo
    ? result.map((item: any) => ({
        ...item,
        buyerId: {
          name: "Verified Buyer (Upgrade Tier to View)",
          email: "Hidden",
          contactNo: "Hidden",
          companyName: "Hidden",
        },
      }))
    : result;

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Timeline inquiries fetched successfully",
    data: finalData,
  });
});

// Submit Quotation / Proposal by Vendor
const submitQuotation = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as any;
  const vendorId = user?._id || user?.userId || req.body.vendorId;
  const { rfqId } = req.params;
  const { offeredPrice, minimumOrderQuantity, deliveryTimeDays, note, unit } = req.body;

  const shop = await ShopModel.findOne({ vendorId });
  if (!shop) {
    throw new AppError(httpStatus.NOT_FOUND, "Vendor shop profile not found.");
  }

  // Silver tier vendors cannot submit quotations
  if (shop.tier === "silver") {
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Silver tier merchants cannot submit direct quotations. Please upgrade to Gold or Platinum."
    );
  }

  const rfq = await RFQModel.findById(rfqId);
  if (!rfq) {
    throw new AppError(httpStatus.NOT_FOUND, "Inquiry (RFQ) not found.");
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

  const existingIdx = rfq.proposals.findIndex(
    (p: any) => String(p.vendorId) === String(vendorId)
  );
  if (existingIdx >= 0) {
    rfq.proposals[existingIdx] = {
      ...rfq.proposals[existingIdx],
      ...proposal,
    };
  } else {
    rfq.proposals.push(proposal);
  }
  rfq.proposalsCount = rfq.proposals.length;
  await rfq.save();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Quotation submitted successfully to buyer!",
    data: rfq,
  });
});

// Get Single RFQ
const getSingleRFQ = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await RFQModel.findById(id)
    .populate("buyerId", "name email contactNo companyName buyerCategory image")
    .populate("proposals.shopId", "basicInfo logo tier");

  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, "Inquiry (RFQ) not found");
  }

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "RFQ fetched successfully",
    data: result,
  });
});

// Update RFQ Status
const updateRFQStatus = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await RFQModel.findByIdAndUpdate(
    id,
    { status: req.body.status },
    { new: true }
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "RFQ status updated successfully",
    data: result,
  });
});

export const RFQControllers = {
  createRFQ,
  getTimelinePosts,
  submitQuotation,
  getSingleRFQ,
  updateRFQStatus,
};

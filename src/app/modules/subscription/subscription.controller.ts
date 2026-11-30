import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import httpStatus from "http-status";
import { SubscriptionPlanModel } from "./subscription.model";
import { ShopModel } from "../shop/shop.model";
import AppError from "../../errors/handleAppError";

// Get All Public Plans
const getAllPlans = catchAsync(async (req: Request, res: Response) => {
  let plans: any = await SubscriptionPlanModel.find({ isActive: true });

  // Auto seed default plans if empty
  if (plans.length === 0) {
    const defaultPlans = [
      {
        name: "silver" as const,
        title: "Silver Merchant (Free)",
        price: 0,
        durationMonths: 12,
        productLimit: 10,
        leadPdfAccess: false,
        timelineInquiryAccess: false,
        directChatAccess: false,
        features: [
          "10 Products / Photos in Shop",
          "Standard Storefront Profile",
          "Basic Support",
        ],
      },
      {
        name: "gold" as const,
        title: "Gold Merchant (Standard)",
        price: 999,
        durationMonths: 1,
        productLimit: 30,
        leadPdfAccess: true,
        timelineInquiryAccess: true,
        directChatAccess: true,
        features: [
          "30 Products / Photos in Shop",
          "Access to RFQ Inquiries",
          "Monthly Buyer Leads Sheet",
          "Direct Buyer Chat Support",
          "Verified Gold Badge",
        ],
      },
      {
        name: "platinum" as const,
        title: "Platinum Merchant (Enterprise)",
        price: 2499,
        durationMonths: 1,
        productLimit: 100,
        leadPdfAccess: true,
        timelineInquiryAccess: true,
        directChatAccess: true,
        features: [
          "100 Products / Photos in Shop",
          "Full Instant Timeline Access",
          "Unlimited Buyer Lead PDFs",
          "Priority Search Ranking",
          "Direct Deal Closing & WhatsApp Integration",
          "Exclusive Platinum Verification Badge",
        ],
      },
    ];

    plans = await SubscriptionPlanModel.insertMany(defaultPlans);
  }

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Subscription plans fetched successfully",
    data: plans,
  });
});

// Vendor: Upgrade / Subscribe to a plan
const upgradeShopSubscription = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as any;
  const { planName } = req.body; // "silver" | "gold" | "platinum"

  const plan = await SubscriptionPlanModel.findOne({ name: planName });
  if (!plan) {
    throw new AppError(httpStatus.NOT_FOUND, "Subscription plan not found");
  }

  const shop = await ShopModel.findOne({ vendorId: user?._id });
  if (!shop) {
    throw new AppError(httpStatus.NOT_FOUND, "Vendor shop not found");
  }

  // Calculate expiry date
  const expiresAt = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + (plan.durationMonths || 1));

  shop.tier = plan.name;
  shop.maxProductsLimit = plan.productLimit;
  shop.subscriptionExpiresAt = expiresAt;
  await shop.save();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `Congratulations! Your shop has been successfully upgraded to ${plan.title}`,
    data: shop,
  });
});

export const SubscriptionControllers = {
  getAllPlans,
  upgradeShopSubscription,
};

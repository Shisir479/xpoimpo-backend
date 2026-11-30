import { Schema, model, Types } from "mongoose";

export type TSubscriptionPlan = {
  name: "silver" | "gold" | "platinum";
  title: string;
  price: number;
  durationMonths: number;
  productLimit: number;
  leadPdfAccess: boolean;
  timelineInquiryAccess: boolean;
  directChatAccess: boolean;
  features: string[];
  isActive: boolean;
};

const subscriptionPlanSchema = new Schema<TSubscriptionPlan>(
  {
    name: {
      type: String,
      enum: ["silver", "gold", "platinum"],
      required: true,
      unique: true,
    },
    title: { type: String, required: true },
    price: { type: Number, required: true, default: 0 },
    durationMonths: { type: Number, default: 1 },
    productLimit: { type: Number, required: true },
    leadPdfAccess: { type: Boolean, default: false },
    timelineInquiryAccess: { type: Boolean, default: false },
    directChatAccess: { type: Boolean, default: false },
    features: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SubscriptionPlanModel = model<TSubscriptionPlan>(
  "subscription_plan",
  subscriptionPlanSchema
);

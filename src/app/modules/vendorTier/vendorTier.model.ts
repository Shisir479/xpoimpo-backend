import { Schema, model, Types } from "mongoose";

export type TVendorTier = {
  _id?: Types.ObjectId;
  name: string; // e.g., "Silver", "Gold", "Diamond Manufacturer"
  slug: string; // e.g., "silver", "gold", "diamond-manufacturer"
  description: string;
  price: number; // One-time registration fee
  currency: string; // e.g., "BDT", "USD"
  durationMonths?: number; // Membership duration in months
  maxProducts: number; // Maximum product listings allowed
  maxImagesPerProduct: number; // Maximum gallery images per product
  features: string[]; // List of feature bullet points
  hasFeaturedShop: boolean; // Eligible to be displayed in Featured Suppliers
  hasFeaturedProducts: boolean; // Eligible to mark products as featured
  hasBusinessAnalytics: boolean; // Access to detailed inquiry analytics
  hasPriorityListing: boolean; // Priority ranking in search/catalog
  canViewRfqBuyerInfo?: boolean; // Can view buyer contact details on RFQs
  canViewRfqBuyerName?: boolean;
  canViewRfqBuyerPhone?: boolean;
  canViewRfqBuyerEmail?: boolean;
  canViewRfqBuyerLocation?: boolean;
  canSubmitRfqQuotation?: boolean; // Can submit quotations on general RFQs
  canSubmitProductQuotation?: boolean; // Can submit quotations on product inquiries
  badgeIcon?: string; // Optional icon identifier or emoji
  displayOrder: number; // Sorting order in UI
  isActive: boolean; // Active or deactivated
  createdAt?: Date;
  updatedAt?: Date;
};

const vendorTierSchema = new Schema<TVendorTier>(
  {
    name: {
      type: String,
      required: [true, "Tier name is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Tier slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    price: {
      type: Number,
      required: [true, "One-time registration price is required"],
      min: 0,
      default: 0,
    },
    currency: {
      type: String,
      default: "BDT",
      enum: ["BDT", "USD"],
    },
    durationMonths: {
      type: Number,
      default: 12,
      min: 1,
    },
    maxProducts: {
      type: Number,
      required: [true, "Maximum product limit is required"],
      min: 1,
      default: 10,
    },
    maxImagesPerProduct: {
      type: Number,
      default: 5,
      min: 1,
    },
    features: {
      type: [String],
      default: [],
    },
    hasFeaturedShop: {
      type: Boolean,
      default: false,
    },
    hasFeaturedProducts: {
      type: Boolean,
      default: false,
    },
    hasBusinessAnalytics: {
      type: Boolean,
      default: false,
    },
    hasPriorityListing: {
      type: Boolean,
      default: false,
    },
    canViewRfqBuyerInfo: {
      type: Boolean,
      default: true,
    },
    canViewRfqBuyerName: {
      type: Boolean,
      default: true,
    },
    canViewRfqBuyerPhone: {
      type: Boolean,
      default: true,
    },
    canViewRfqBuyerEmail: {
      type: Boolean,
      default: true,
    },
    canViewRfqBuyerLocation: {
      type: Boolean,
      default: true,
    },
    canSubmitRfqQuotation: {
      type: Boolean,
      default: true,
    },
    canSubmitProductQuotation: {
      type: Boolean,
      default: true,
    },
    badgeIcon: {
      type: String,
      default: "⭐",
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const VendorTierModel = model<TVendorTier>("vendor_tier", vendorTierSchema);

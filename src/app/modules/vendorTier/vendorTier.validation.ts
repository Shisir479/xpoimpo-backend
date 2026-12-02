import { z } from "zod";

const createVendorTierZodSchema = z.object({
  name: z.string({ required_error: "Tier name is required" }).min(2),
  slug: z.string().optional(),
  description: z.string().optional(),
  price: z.number({ required_error: "Price is required" }).min(0),
  currency: z.enum(["BDT", "USD"]).default("BDT"),
  maxProducts: z.number({ required_error: "Max products is required" }).min(1),
  maxImagesPerProduct: z.number().min(1).default(5),
  features: z.array(z.string()).default([]),
  hasFeaturedShop: z.boolean().default(false),
  hasFeaturedProducts: z.boolean().default(false),
  hasBusinessAnalytics: z.boolean().default(false),
  hasPriorityListing: z.boolean().default(false),
  canViewRfqBuyerInfo: z.boolean().default(true),
  canSubmitRfqQuotation: z.boolean().default(true),
  canSubmitProductQuotation: z.boolean().default(true),
  badgeIcon: z.string().optional().default("⭐"),
  displayOrder: z.number().default(0),
  isActive: z.boolean().default(true),
});

const updateVendorTierZodSchema = z.object({
  name: z.string().min(2).optional(),
  slug: z.string().optional(),
  description: z.string().optional(),
  price: z.number().min(0).optional(),
  currency: z.enum(["BDT", "USD"]).optional(),
  maxProducts: z.number().min(1).optional(),
  maxImagesPerProduct: z.number().min(1).optional(),
  features: z.array(z.string()).optional(),
  hasFeaturedShop: z.boolean().optional(),
  hasFeaturedProducts: z.boolean().optional(),
  hasBusinessAnalytics: z.boolean().optional(),
  hasPriorityListing: z.boolean().optional(),
  canViewRfqBuyerInfo: z.boolean().optional(),
  canSubmitRfqQuotation: z.boolean().optional(),
  canSubmitProductQuotation: z.boolean().optional(),
  badgeIcon: z.string().optional(),
  displayOrder: z.number().optional(),
  isActive: z.boolean().optional(),
});

export const VendorTierValidations = {
  createVendorTierZodSchema,
  updateVendorTierZodSchema,
};

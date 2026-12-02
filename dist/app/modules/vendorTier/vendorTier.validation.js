"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VendorTierValidations = void 0;
const zod_1 = require("zod");
const createVendorTierZodSchema = zod_1.z.object({
    name: zod_1.z.string({ error: "Tier name is required" }).min(2),
    slug: zod_1.z.string().optional(),
    description: zod_1.z.string().optional(),
    price: zod_1.z.number({ error: "Price is required" }).min(0),
    currency: zod_1.z.enum(["BDT", "USD"]).default("BDT"),
    maxProducts: zod_1.z.number({ error: "Max products is required" }).min(1),
    maxImagesPerProduct: zod_1.z.number().min(1).default(5),
    features: zod_1.z.array(zod_1.z.string()).default([]),
    hasFeaturedShop: zod_1.z.boolean().default(false),
    hasFeaturedProducts: zod_1.z.boolean().default(false),
    hasBusinessAnalytics: zod_1.z.boolean().default(false),
    hasPriorityListing: zod_1.z.boolean().default(false),
    canViewRfqBuyerInfo: zod_1.z.boolean().default(true),
    canSubmitRfqQuotation: zod_1.z.boolean().default(true),
    canSubmitProductQuotation: zod_1.z.boolean().default(true),
    badgeIcon: zod_1.z.string().optional().default("⭐"),
    displayOrder: zod_1.z.number().default(0),
    isActive: zod_1.z.boolean().default(true),
});
const updateVendorTierZodSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).optional(),
    slug: zod_1.z.string().optional(),
    description: zod_1.z.string().optional(),
    price: zod_1.z.number().min(0).optional(),
    currency: zod_1.z.enum(["BDT", "USD"]).optional(),
    maxProducts: zod_1.z.number().min(1).optional(),
    maxImagesPerProduct: zod_1.z.number().min(1).optional(),
    features: zod_1.z.array(zod_1.z.string()).optional(),
    hasFeaturedShop: zod_1.z.boolean().optional(),
    hasFeaturedProducts: zod_1.z.boolean().optional(),
    hasBusinessAnalytics: zod_1.z.boolean().optional(),
    hasPriorityListing: zod_1.z.boolean().optional(),
    canViewRfqBuyerInfo: zod_1.z.boolean().optional(),
    canSubmitRfqQuotation: zod_1.z.boolean().optional(),
    canSubmitProductQuotation: zod_1.z.boolean().optional(),
    badgeIcon: zod_1.z.string().optional(),
    displayOrder: zod_1.z.number().optional(),
    isActive: zod_1.z.boolean().optional(),
});
exports.VendorTierValidations = {
    createVendorTierZodSchema,
    updateVendorTierZodSchema,
};

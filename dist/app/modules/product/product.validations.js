"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProductZodSchema = exports.createProductZodSchema = void 0;
const zod_1 = require("zod");
// brandAndCategories validation
const brandAndCategoryZodSchema = zod_1.z.object({
    // brand: z.string({
    //   error: () => "Brand ID is required!",
    // }),
    brand: zod_1.z.string().optional(),
    categories: zod_1.z
        .array(zod_1.z.string({ error: () => "Category ID must be a string!" }))
        .min(1, { message: "At least one category is required!" }),
    tags: zod_1.z
        .array(zod_1.z.string({ error: () => "Tag ID must be a string!" }))
        .optional()
        .default([]),
});
const updatebrandAndCategoryZodSchema = zod_1.z.object({
    brand: zod_1.z.string(),
    categories: zod_1.z.array(zod_1.z.string({ error: () => "Category ID must be a string!" })),
    tags: zod_1.z
        .array(zod_1.z.string({ error: () => "Tag ID must be a string!" }))
        .optional(),
});
// description validation
const descriptionZodSchema = zod_1.z.object({
    name: zod_1.z.string({
        error: () => "Name is required!",
    }),
    slug: zod_1.z.string().optional(),
    unit: zod_1.z.string({
        error: () => "Unit is required!",
    }),
    description: zod_1.z.string({
        error: () => "A small description is required!",
    }),
    status: zod_1.z.enum(["publish", "draft"], { message: "Custom error message" }),
});
// external product validation
const externalZodSchema = zod_1.z.object({
    productUrl: zod_1.z.string().optional(),
    buttonLabel: zod_1.z.string().optional(),
});
// commission schema validation
const commissionZodSchema = zod_1.z.object({
    regularType: zod_1.z
        .enum(["percentage", "fixed"], {
        message: "Regular type must be either 'percentage' or 'fixed'",
    })
        .default("percentage"),
    regularValue: zod_1.z
        .number({ error: () => ({ message: "Regular value must be a number" }) })
        .nonnegative("Regular commission value cannot be negative")
        .default(0),
    retailType: zod_1.z
        .enum(["percentage", "fixed"], {
        message: "Retail type must be either 'percentage' or 'fixed'",
    })
        .default("percentage"),
    retailValue: zod_1.z
        .number({ error: () => ({ message: "Retail value must be a number" }) })
        .nonnegative("Retail commission value cannot be negative")
        .default(0),
    allowManualOverride: zod_1.z.boolean().optional().default(false),
});
// productInfo validation for B2B Marketplace
const productInfoZodSchema = zod_1.z.object({
    sku: zod_1.z.string().optional(),
    moq: zod_1.z.number({
        error: () => "Minimum Order Quantity (MOQ) is required!",
    }).min(1, "MOQ must be at least 1"),
    supplyCapacity: zod_1.z.string().optional(),
    sampleAvailable: zod_1.z.boolean().optional(),
    customizationAvailable: zod_1.z.boolean().optional(),
    countryOfOrigin: zod_1.z.string().optional(),
    leadTime: zod_1.z.string().optional(),
    width: zod_1.z.string().optional(),
    height: zod_1.z.string().optional(),
    length: zod_1.z.string().optional(),
    weight: zod_1.z.string().optional(),
    packagingDetails: zod_1.z.string().optional(),
    // B2B Pricing Fields
    price: zod_1.z.number().optional().nullable(),
    currency: zod_1.z.enum(["BDT", "USD"]).optional().default("BDT"),
    priceUnit: zod_1.z.string().optional().default("Piece"),
    showPrice: zod_1.z.boolean().optional().default(true),
    negotiable: zod_1.z.boolean().optional().default(false),
    // Optional legacy e-commerce fields
    salePrice: zod_1.z.number().optional().default(0),
    retailPrice: zod_1.z.number().optional(),
    wholeSalePrice: zod_1.z.number().optional(),
    discount: zod_1.z.number().optional(),
    quantity: zod_1.z.number().optional().default(0),
    isDigital: zod_1.z.boolean().optional(),
    digital: zod_1.z.string().optional(),
    isExternal: zod_1.z.boolean().optional(),
    external: externalZodSchema.optional(),
});
const attributeZodSchema = zod_1.z.object({
    name: zod_1.z.string(),
    values: zod_1.z.array(zod_1.z.string()),
});
const variantInfoZodSchema = zod_1.z.object({
    attributes: zod_1.z.record(zod_1.z.string(), zod_1.z.string()),
    sku: zod_1.z.string().optional(),
    image: zod_1.z.string().optional(),
    price: zod_1.z.number().optional().default(0),
    salePrice: zod_1.z.number().optional().default(0),
    quantity: zod_1.z.number().optional().default(0),
});
// Main Product Validation
exports.createProductZodSchema = zod_1.z.object({
    shopId: zod_1.z.string().optional(),
    video: zod_1.z.string().optional(),
    brandAndCategories: brandAndCategoryZodSchema,
    description: descriptionZodSchema,
    productType: zod_1.z.enum(["simple", "variable"], {
        message: "Product type must be 'simple' or 'variable'",
    }),
    productInfo: productInfoZodSchema,
    specifications: zod_1.z.any().optional(),
    // commission validation
    commission: commissionZodSchema.optional(),
    isFeatured: zod_1.z.boolean().optional(),
    isTopProduct: zod_1.z.boolean().optional(),
    sortOrder: zod_1.z.number().optional(),
    relatedProducts: zod_1.z.array(zod_1.z.string()).optional(),
    attributes: zod_1.z.array(attributeZodSchema).optional(),
    variants: zod_1.z.array(variantInfoZodSchema).optional(),
    productHighlights: zod_1.z.array(zod_1.z.object({ title: zod_1.z.string(), description: zod_1.z.string() })).optional(),
    featuresAndBenefits: zod_1.z.array(zod_1.z.object({ title: zod_1.z.string(), description: zod_1.z.string() })).optional(),
    careInstructions: zod_1.z.array(zod_1.z.string()).optional(),
});
exports.updateProductZodSchema = zod_1.z.object({
    shopId: zod_1.z.string().optional(),
    featuredImg: zod_1.z.string().url("Invalid feature image URL!").optional(),
    gallery: zod_1.z.array(zod_1.z.string().url("Invalid gallery image URL!")).optional(),
    video: zod_1.z.string().optional(),
    brandAndCategories: zod_1.z.any(),
    description: zod_1.z.any().optional(),
    productType: zod_1.z
        .enum(["simple", "variable"], {
        message: "Product type must be 'simple' or 'variable'",
    })
        .optional(),
    productInfo: zod_1.z.any(),
    specifications: zod_1.z.any().optional(),
    deletedImages: zod_1.z.array(zod_1.z.string()).optional(),
    isFeatured: zod_1.z.boolean().optional(),
    isTopProduct: zod_1.z.boolean().optional(),
    sortOrder: zod_1.z.number().optional(),
    relatedProducts: zod_1.z.array(zod_1.z.string()).optional(),
    attributes: zod_1.z.array(attributeZodSchema).optional(),
    variants: zod_1.z.array(variantInfoZodSchema).optional(),
    productHighlights: zod_1.z.array(zod_1.z.object({ title: zod_1.z.string(), description: zod_1.z.string() })).optional(),
    featuresAndBenefits: zod_1.z.array(zod_1.z.object({ title: zod_1.z.string(), description: zod_1.z.string() })).optional(),
    careInstructions: zod_1.z.array(zod_1.z.string()).optional(),
});

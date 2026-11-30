import { z } from "zod";

// brandAndCategories validation
const brandAndCategoryZodSchema = z.object({
  // brand: z.string({
  //   error: () => "Brand ID is required!",
  // }),
  brand: z.string().optional(),
  categories: z
    .array(z.string({ error: () => "Category ID must be a string!" }))
    .min(1, { message: "At least one category is required!" }),
  tags: z
    .array(z.string({ error: () => "Tag ID must be a string!" }))
    .optional()
    .default([]),
});

const updatebrandAndCategoryZodSchema = z.object({
  brand: z.string(),
  categories: z.array(
    z.string({ error: () => "Category ID must be a string!" })
  ),
  tags: z
    .array(z.string({ error: () => "Tag ID must be a string!" }))
    .optional(),
});
// description validation
const descriptionZodSchema = z.object({
  name: z.string({
    error: () => "Name is required!",
  }),
  slug: z.string().optional(),
  unit: z.string({
    error: () => "Unit is required!",
  }),
  description: z.string({
    error: () => "A small description is required!",
  }),
  status: z.enum(["publish", "draft"], { message: "Custom error message" }),
});

// external product validation
const externalZodSchema = z.object({
  productUrl: z.string().optional(),
  buttonLabel: z.string().optional(),
});

// commission schema validation
const commissionZodSchema = z.object({
  regularType: z
    .enum(["percentage", "fixed"] as const, {
      message: "Regular type must be either 'percentage' or 'fixed'",
    })
    .default("percentage"),

  regularValue: z
    .number({ error: () => ({ message: "Regular value must be a number" }) })
    .nonnegative("Regular commission value cannot be negative")
    .default(0),

  retailType: z
    .enum(["percentage", "fixed"] as const, {
      message: "Retail type must be either 'percentage' or 'fixed'",
    })
    .default("percentage"),

  retailValue: z
    .number({ error: () => ({ message: "Retail value must be a number" }) })
    .nonnegative("Retail commission value cannot be negative")
    .default(0),

  allowManualOverride: z.boolean().optional().default(false),
});

// productInfo validation for B2B Marketplace
const productInfoZodSchema = z.object({
  sku: z.string().optional(),
  moq: z.number({
    error: () => "Minimum Order Quantity (MOQ) is required!",
  }).min(1, "MOQ must be at least 1"),
  supplyCapacity: z.string().optional(),
  sampleAvailable: z.boolean().optional(),
  customizationAvailable: z.boolean().optional(),
  countryOfOrigin: z.string().optional(),
  leadTime: z.string().optional(),
  width: z.string().optional(),
  height: z.string().optional(),
  length: z.string().optional(),
  weight: z.string().optional(),
  packagingDetails: z.string().optional(),

  // B2B Pricing Fields
  price: z.number().optional().nullable(),
  currency: z.enum(["BDT", "USD"]).optional().default("BDT"),
  priceUnit: z.string().optional().default("Piece"),
  showPrice: z.boolean().optional().default(true),
  negotiable: z.boolean().optional().default(false),

  // Optional legacy e-commerce fields
  salePrice: z.number().optional().default(0),
  retailPrice: z.number().optional(),
  wholeSalePrice: z.number().optional(),
  discount: z.number().optional(),
  quantity: z.number().optional().default(0),
  isDigital: z.boolean().optional(),
  digital: z.string().optional(),
  isExternal: z.boolean().optional(),
  external: externalZodSchema.optional(),
});

const attributeZodSchema = z.object({
  name: z.string(),
  values: z.array(z.string()),
});

const variantInfoZodSchema = z.object({
  attributes: z.record(z.string(), z.string()),
  sku: z.string().optional(),
  image: z.string().optional(),
  price: z.number().optional().default(0),
  salePrice: z.number().optional().default(0),
  quantity: z.number().optional().default(0),
});

// Main Product Validation
export const createProductZodSchema = z.object({
  shopId: z.string().optional(),
  video: z.string().optional(),
  brandAndCategories: brandAndCategoryZodSchema,
  description: descriptionZodSchema,
  productType: z.enum(["simple", "variable"], {
    message: "Product type must be 'simple' or 'variable'",
  }),
  productInfo: productInfoZodSchema,
  specifications: z.any().optional(),
  // commission validation
  commission: commissionZodSchema.optional(),
  isFeatured: z.boolean().optional(),
  isTopProduct: z.boolean().optional(),
  sortOrder: z.number().optional(),
  relatedProducts: z.array(z.string()).optional(),
  attributes: z.array(attributeZodSchema).optional(),
  variants: z.array(variantInfoZodSchema).optional(),
  productHighlights: z.array(z.object({ title: z.string(), description: z.string() })).optional(),
  featuresAndBenefits: z.array(z.object({ title: z.string(), description: z.string() })).optional(),
  careInstructions: z.array(z.string()).optional(),
});

export const updateProductZodSchema = z.object({
  shopId: z.string().optional(),
  featuredImg: z.string().url("Invalid feature image URL!").optional(),
  gallery: z.array(z.string().url("Invalid gallery image URL!")).optional(),
  video: z.string().optional(),
  brandAndCategories: z.any(),
  description: z.any().optional(),
  productType: z
    .enum(["simple", "variable"], {
      message: "Product type must be 'simple' or 'variable'",
    })
    .optional(),
  productInfo: z.any(),
  specifications: z.any().optional(),
  deletedImages: z.array(z.string()).optional(),
  isFeatured: z.boolean().optional(),
  isTopProduct: z.boolean().optional(),
  sortOrder: z.number().optional(),
  relatedProducts: z.array(z.string()).optional(),
  attributes: z.array(attributeZodSchema).optional(),
  variants: z.array(variantInfoZodSchema).optional(),
  productHighlights: z.array(z.object({ title: z.string(), description: z.string() })).optional(),
  featuresAndBenefits: z.array(z.object({ title: z.string(), description: z.string() })).optional(),
  careInstructions: z.array(z.string()).optional(),
});

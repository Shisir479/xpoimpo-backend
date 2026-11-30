import { Types } from "mongoose";

export type TBrandAndCategories = {
  brand?: Types.ObjectId;
  categories: Types.ObjectId[];
  tags: Types.ObjectId[];
};

export type TDescription = {
  name: string;
  slug?: string;
  unit: string;
  description: string;
  status: "publish" | "draft";
};

export type TCommission = {
  regularType: "percentage" | "fixed";
  regularValue: number; // e.g., 5% or 50 taka
  retailType: "percentage" | "fixed";
  retailValue: number; // e.g., 7% or 100 taka
  allowManualOverride?: boolean;
};

export type TExternal = {
  productUrl: string;
  buttonLabel: string;
};

export type TProductInfo = {
  sku?: string;
  moq: number; // Minimum Order Quantity (required for B2B)
  supplyCapacity?: string;
  sampleAvailable?: boolean;
  customizationAvailable?: boolean;
  countryOfOrigin?: string;
  leadTime?: string;
  width?: string;
  height?: string;
  length?: string;
  weight?: string;
  packagingDetails?: string;

  // B2B Pricing Fields
  price?: number;
  currency?: "BDT" | "USD";
  priceUnit?: string;
  showPrice?: boolean;
  negotiable?: boolean;

  // Legacy fields kept optional for backward compatibility
  salePrice?: number;
  retailPrice?: number;
  wholeSalePrice?: number;
  discount?: number;
  quantity?: number;
  isDigital?: boolean;
  digital?: string;
  isExternal?: boolean;
  external?: TExternal;
};

export type TAttribute = {
  name: string;
  values: string[];
};

export type TVariantInfo = {
  attributes: { [key: string]: string };
  sku?: string;
  image?: string;
  // Optional legacy fields for backward compatibility
  price?: number;
  salePrice?: number;
  quantity?: number;
};

export type TFeature = {
  title: string;
  description: string;
};

export type TProduct = {
  shopId?: Types.ObjectId;
  featuredImg: string;
  gallery: string[];
  video?: string;
  brandAndCategories: TBrandAndCategories;
  description: TDescription;
  productType: "simple" | "variable";
  productInfo: TProductInfo;
  specifications?: [{ key: string; value: string }];
  deletedImages?: string[];
  commission?: TCommission;
  isFeatured?: boolean;
  isTopProduct?: boolean;
  sortOrder?: number;
  relatedProducts?: Types.ObjectId[];
  attributes?: TAttribute[];
  variants?: TVariantInfo[];
  productHighlights?: TFeature[];
  featuresAndBenefits?: TFeature[];
  careInstructions?: string[];
};

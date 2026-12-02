"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductModel = void 0;
const mongoose_1 = require("mongoose");
const calculateDiscount = (price, salePrice) => {
    if (!salePrice || salePrice <= 0)
        return 0;
    return Math.round(((price - salePrice) / price) * 100);
};
const brandAndCategorySchema = new mongoose_1.Schema({
    brand: {
        type: mongoose_1.Schema.Types.ObjectId,
        // required: [true, "Brand is Required!"],
        ref: "brand",
    },
    categories: {
        type: [mongoose_1.Schema.Types.ObjectId],
        required: [true, "Category is Required!"],
        ref: "category",
    },
    tags: {
        type: [mongoose_1.Schema.Types.ObjectId],
        required: [true, "Tag is Required!"],
        ref: "tag",
    },
}, { _id: false } // Prevents creating a separate _id for icon
);
const commissionSchema = new mongoose_1.Schema({
    regularType: {
        type: String,
        enum: ["percentage", "fixed"],
        default: "percentage",
    },
    regularValue: {
        type: Number,
        default: 0, // default commission
    },
    retailType: {
        type: String,
        enum: ["percentage", "fixed"],
        default: "percentage",
    },
    retailValue: {
        type: Number,
        default: 0,
    },
    allowManualOverride: {
        type: Boolean,
        default: false,
    },
}, { _id: false });
const featureSchema = new mongoose_1.Schema({
    title: { type: String },
    description: { type: String },
}, { _id: false });
const descriptionSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: [true, "Name is Required!"],
    },
    slug: { type: String },
    unit: {
        type: String,
        required: [true, "Unit is Required!"],
    },
    description: {
        type: String,
        required: [true, "A small description is required!"],
    },
    status: {
        type: String,
        enum: ["publish", "draft"],
        required: [true, "Status is required!"],
        default: "draft",
    },
}, { _id: false } // Prevents creating a separate _id for icon
);
const externalSchema = new mongoose_1.Schema({
    productUrl: {
        type: String,
    },
    buttonLabel: {
        type: String,
    },
}, { _id: false } // Prevents creating a separate _id for icon
);
const productInfoSchema = new mongoose_1.Schema({
    sku: {
        type: String,
        default: "",
    },
    moq: {
        type: Number,
        required: [true, "Minimum Order Quantity (MOQ) is required!"],
        default: 1,
    },
    supplyCapacity: {
        type: String,
        default: "",
    },
    sampleAvailable: {
        type: Boolean,
        default: false,
    },
    customizationAvailable: {
        type: Boolean,
        default: false,
    },
    countryOfOrigin: {
        type: String,
        default: "",
    },
    leadTime: {
        type: String,
        default: "",
    },
    width: {
        type: String,
        default: "",
    },
    height: {
        type: String,
        default: "",
    },
    length: {
        type: String,
        default: "",
    },
    weight: {
        type: String,
        default: "",
    },
    packagingDetails: {
        type: String,
        default: "",
    },
    // B2B Pricing Fields
    price: {
        type: Number,
        default: null,
    },
    currency: {
        type: String,
        enum: ["BDT", "USD"],
        default: "BDT",
    },
    priceUnit: {
        type: String,
        default: "Piece",
    },
    showPrice: {
        type: Boolean,
        default: true,
    },
    negotiable: {
        type: Boolean,
        default: false,
    },
    // Optional legacy e-commerce fields for database backward compatibility
    salePrice: {
        type: Number,
        default: 0,
    },
    retailPrice: {
        type: Number,
        default: 0,
    },
    wholeSalePrice: {
        type: Number,
        default: 0,
    },
    discount: {
        type: Number,
        default: 0,
    },
    quantity: {
        type: Number,
        default: 0,
    },
    isDigital: {
        type: Boolean,
        default: false,
    },
    digital: {
        type: String,
        default: "",
    },
    isExternal: {
        type: Boolean,
        default: false,
    },
    external: externalSchema,
}, {
    timestamps: true,
});
const productSchema = new mongoose_1.Schema({
    shopId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "shop",
    },
    featuredImg: {
        type: String,
        required: [true, "Feature image is Required!"],
    },
    gallery: {
        type: [String],
        required: [true, "Gallery is Required!"],
        default: [],
    },
    video: {
        type: String,
    },
    brandAndCategories: brandAndCategorySchema,
    description: descriptionSchema,
    productType: {
        type: String,
        enum: ["simple", "variable"],
        required: [true, "Product type is Required!"],
    },
    productInfo: productInfoSchema,
    specifications: [
        {
            key: { type: String },
            value: { type: String },
        },
    ],
    //commission field
    commission: commissionSchema,
    isFeatured: {
        type: Boolean,
        default: false,
    },
    isTopProduct: {
        type: Boolean,
        default: false,
    },
    sortOrder: {
        type: Number,
        default: 999999,
    },
    relatedProducts: [
        {
            type: mongoose_1.Schema.Types.ObjectId,
            ref: "product",
        },
    ],
    attributes: [
        {
            name: { type: String },
            values: [{ type: String }],
        },
    ],
    variants: [
        {
            attributes: { type: Map, of: String },
            sku: { type: String, default: "" },
            image: { type: String, default: "" },
            price: { type: Number, default: 0 },
            salePrice: { type: Number, default: 0 },
            quantity: { type: Number, default: 0 },
        },
    ],
    productHighlights: {
        type: [featureSchema],
        default: [],
    },
    featuresAndBenefits: {
        type: [featureSchema],
        default: [],
    },
    careInstructions: {
        type: [String],
        default: [],
    },
}, {
    timestamps: true,
});
// 🔹 Pre-save middleware (for create)
productSchema.pre("save", function (next) {
    var _a, _b;
    const product = this;
    if (((_a = product.productInfo) === null || _a === void 0 ? void 0 : _a.price) && ((_b = product.productInfo) === null || _b === void 0 ? void 0 : _b.salePrice)) {
        product.productInfo.discount = calculateDiscount(product.productInfo.price, product.productInfo.salePrice);
    }
    else {
        product.productInfo.discount = 0;
    }
    next();
});
// 🔹 Pre-findOneAndUpdate middleware (for update)
productSchema.pre("findOneAndUpdate", function (next) {
    var _a, _b;
    const update = this.getUpdate();
    if (((_a = update === null || update === void 0 ? void 0 : update.productInfo) === null || _a === void 0 ? void 0 : _a.price) !== undefined) {
        const price = update.productInfo.price;
        const salePrice = (_b = update.productInfo.salePrice) !== null && _b !== void 0 ? _b : 0;
        update.productInfo.discount = calculateDiscount(price, salePrice);
    }
    this.setUpdate(update);
    next();
});
exports.ProductModel = (0, mongoose_1.model)("product", productSchema);

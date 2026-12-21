import { Schema, model, Types } from "mongoose";

export type TRFQProposal = {
  vendorId: Types.ObjectId;
  shopId: Types.ObjectId;
  offeredPrice: number;
  unit: string;
  minimumOrderQuantity: number;
  deliveryTimeDays: number;
  note?: string;
  createdAt: Date;
};

export type TRFQStatus = "open" | "closed" | "in-negotiation";

export type TRFQ = {
  buyerId: Types.ObjectId;
  title: string;
  category: string;
  description: string;
  quantity: number;
  unit: string;
  targetPrice?: number;
  images?: string[];
  deliveryLocation?: string;
  packaging?: string;
  buyerCountry?: string;
  buyerCountryCode?: string;
  buyerCountryFlag?: string;
  deadline?: Date;
  status: TRFQStatus;
  proposals: TRFQProposal[];
  proposalsCount: number;
  targetShopId?: Types.ObjectId;
  productId?: Types.ObjectId;
};

const rfqProposalSchema = new Schema<TRFQProposal>(
  {
    vendorId: { type: Schema.Types.ObjectId, ref: "user", required: true },
    shopId: { type: Schema.Types.ObjectId, ref: "shop", required: true },
    offeredPrice: { type: Number, required: true },
    unit: { type: String, default: "pcs" },
    minimumOrderQuantity: { type: Number, default: 1 },
    deliveryTimeDays: { type: Number, default: 7 },
    note: { type: String },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const rfqSchema = new Schema<TRFQ>(
  {
    buyerId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: [true, "Buyer ID is required"],
    },
    title: {
      type: String,
      required: [true, "Title is required"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
    },
    unit: {
      type: String,
      default: "pcs",
    },
    targetPrice: {
      type: Number,
    },
    images: {
      type: [String],
      default: [],
    },
    deliveryLocation: {
      type: String,
    },
    packaging: {
      type: String,
      default: "",
    },
    buyerCountry: {
      type: String,
      default: "",
    },
    buyerCountryCode: {
      type: String,
      default: "",
    },
    buyerCountryFlag: {
      type: String,
      default: "",
    },
    deadline: {
      type: Date,
    },
    status: {
      type: String,
      enum: ["open", "closed", "in-negotiation"],
      default: "open",
    },
    proposals: {
      type: [rfqProposalSchema],
      default: [],
    },
    proposalsCount: {
      type: Number,
      default: 0,
    },
    targetShopId: {
      type: Schema.Types.ObjectId,
      ref: "shop",
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: "product",
    },
  },
  {
    timestamps: true,
  }
);

export const RFQModel = model<TRFQ>("rfq", rfqSchema);

import { Schema, model, Types } from "mongoose";

export type TLead = {
  title: string;
  category: string;
  description?: string;
  buyers: Types.ObjectId[];
  tierAccess: ("silver" | "gold" | "platinum")[];
  pdfUrl?: string;
  isActive: boolean;
};

const leadSchema = new Schema<TLead>(
  {
    title: {
      type: String,
      required: [true, "Lead title is required"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
    },
    description: {
      type: String,
    },
    buyers: [
      {
        type: Schema.Types.ObjectId,
        ref: "user",
      },
    ],
    tierAccess: {
      type: [String],
      enum: ["silver", "gold", "platinum"],
      default: ["platinum"],
    },
    pdfUrl: {
      type: String,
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

export const LeadModel = model<TLead>("lead", leadSchema);

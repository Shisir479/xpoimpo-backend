import { Schema, model, Types } from "mongoose";

export type TLeadAssignment = {
  leadPackageId: Types.ObjectId;
  vendorId: Types.ObjectId;
  shopId: Types.ObjectId;
  tierAtDownload: "silver" | "gold" | "platinum";
  downloadedAt: Date;
  ipAddress?: string;
};

const leadAssignmentSchema = new Schema<TLeadAssignment>(
  {
    leadPackageId: {
      type: Schema.Types.ObjectId,
      ref: "lead_package",
      required: true,
    },
    vendorId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    shopId: {
      type: Schema.Types.ObjectId,
      ref: "shop",
      required: true,
    },
    tierAtDownload: {
      type: String,
      enum: ["silver", "gold", "platinum"],
      required: true,
    },
    downloadedAt: {
      type: Date,
      default: Date.now,
    },
    ipAddress: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const LeadAssignmentModel = model<TLeadAssignment>(
  "lead_assignment",
  leadAssignmentSchema
);

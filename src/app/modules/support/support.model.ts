import { Schema, model } from "mongoose";

export interface TSupportMessage {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  role: "buyer" | "vendor" | "guest";
  status: "pending" | "resolved";
}

const supportSchema = new Schema<TSupportMessage>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, default: "", trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ["buyer", "vendor", "guest"],
      default: "guest",
    },
    status: {
      type: String,
      enum: ["pending", "resolved"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export const SupportModel = model<TSupportMessage>("Support", supportSchema);

import QueryBuilder from "../../builder/QueryBuilder";
import { VendorSearchableFields } from "./vendor.consts";
import { TVendor } from "./vendor.interface";
import { VendorModel } from "./vendor.model";
import { UserModel } from "../user/user.model";
import { ShopModel } from "../shop/shop.model";
import { ProductModel } from "../product/product.model";

const createVendorOnDB = async (payload: TVendor) => {
  const result = await VendorModel.create(payload);
  return result;
};

const formatShopAddress = (shopAddress: any): string => {
  if (!shopAddress) return "United States";

  const parseMaybeJson = (val: unknown): any => {
    if (typeof val !== "string") return val;
    const trimmed = val.trim();
    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  };

  const parts: string[] = [];
  const collect = (input: unknown) => {
    const parsed = parseMaybeJson(input);
    if (!parsed) return;
    if (typeof parsed === "string") {
      if (parsed.trim()) parts.push(parsed.trim());
    } else if (typeof parsed === "object") {
      const obj = parsed as Record<string, unknown>;
      for (const key of [
        "streetAddress",
        "street",
        "area",
        "city",
        "district",
        "state",
        "country",
      ]) {
        if (obj[key]) collect(obj[key]);
      }
    }
  };

  collect(shopAddress);

  const uniqueParts = Array.from(new Set(parts.map((p) => p.trim()).filter(Boolean)));
  return uniqueParts.length > 0 ? uniqueParts.join(", ") : "United States";
};

const getAllVendorFromDB = async (query: Record<string, unknown>) => {
  // Query all users who have role = "vendor"
  const userFilter: any = { role: "vendor" };
  if (query.searchTerm) {
    const regex = new RegExp(String(query.searchTerm), "i");
    userFilter.$or = [{ name: regex }, { email: regex }, { contactNo: regex }];
  }

  const vendors = await UserModel.find(userFilter).sort({ createdAt: -1 }).lean();

  // Populate their corresponding shop & product counts (lightweight select)
  const vendorData = await Promise.all(
    vendors.map(async (v: any) => {
      const shop = await ShopModel.findOne({ vendorId: v._id })
        .select("logo coverImage basicInfo shopAddress status tier isFeaturedShop sortOrder createdAt")
        .lean();
      const productCount = shop ? await ProductModel.countDocuments({ shopId: shop._id }) : 0;

      return {
        _id: v._id?.toString(),
        name: shop?.basicInfo?.name || v.name || "Vendor",
        ownerName: v.name,
        contactEmail: v.email || "N/A",
        phone: v.contactNo || "N/A",
        status: shop?.status === "active" ? "Active" : (v.status === "active" ? "Active" : "Pending"),
        createdAt: v.createdAt || shop?.createdAt || new Date(),
        products: productCount,
        sales: `৳0`,
        tier: shop?.tier || "Standard",
        shopId: shop?._id?.toString() || null,
        logo: shop?.logo || shop?.coverImage || v.image || "",
        description: shop?.basicInfo?.description || "",
        city: formatShopAddress(shop?.shopAddress),
        isFeaturedShop: Boolean(shop?.isFeaturedShop),
        sortOrder:
          typeof shop?.sortOrder === "number" && shop.sortOrder < 999999
            ? shop.sortOrder
            : null,
      };
    })
  );

  vendorData.sort((a, b) => {
    const orderDiff = (a.sortOrder ?? 999999) - (b.sortOrder ?? 999999);
    if (orderDiff !== 0) return orderDiff;
    const featuredDiff = Number(b.isFeaturedShop) - Number(a.isFeaturedShop);
    if (featuredDiff !== 0) return featuredDiff;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return vendorData;
};
const getSingleVendorFromDB = async (id: string) => {
  const user = await UserModel.findById(id).lean();
  if (user && user.role === "vendor") {
    const shop = await ShopModel.findOne({ vendorId: user._id }).lean();
    return {
      ...user,
      shop,
    };
  }
  const result = await VendorModel.findById(id);
  return result;
};

const deleteVendorFromDB = async (id: string) => {
  const shops = await ShopModel.find({ vendorId: id }).select("_id").lean();
  const shopIds = shops.map((s: any) => s._id);

  if (shopIds.length > 0) {
    await ProductModel.deleteMany({ shopId: { $in: shopIds } });
    await ShopModel.deleteMany({ vendorId: id });
  }

  const deletedUser = await UserModel.findByIdAndDelete(id);
  const deletedVendor = await VendorModel.findByIdAndDelete(id);
  return deletedUser || deletedVendor;
};

export const vendorServices = {
  createVendorOnDB,
  getAllVendorFromDB,
  getSingleVendorFromDB,
  deleteVendorFromDB,
};

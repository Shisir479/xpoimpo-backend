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

const getAllVendorFromDB = async (query: Record<string, unknown>) => {
  // Query all users who have role = "vendor"
  const userFilter: any = { role: "vendor" };
  if (query.searchTerm) {
    const regex = new RegExp(String(query.searchTerm), "i");
    userFilter.$or = [{ name: regex }, { email: regex }, { contactNo: regex }];
  }

  const vendors = await UserModel.find(userFilter).sort({ createdAt: -1 }).lean();

  // Populate their corresponding shop & product counts
  const vendorData = await Promise.all(
    vendors.map(async (v: any) => {
      const shop = await ShopModel.findOne({ vendorId: v._id }).lean();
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
        city: shop?.shopAddress?.city || "Bangladesh",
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

export const vendorServices = {
  createVendorOnDB,
  getAllVendorFromDB,
  getSingleVendorFromDB,
};

import { Router } from "express";
import auth from "../../middlewares/auth";
import { multerUpload } from "../../config/multer.config";
import { RFQControllers } from "./rfq.controller";

const router = Router();

// Get RFQs (Buyers see their own, Vendors/Admins see all open RFQs)
router.get(
  "/",
  async (req, res, next) => {
    try {
      const { RFQModel } = await import("./rfq.model");
      let filter: any = {};
      let hideBuyerInfo = false;
      let hideBuyerName = false;
      let hideBuyerPhone = false;
      let hideBuyerEmail = false;
      let hideBuyerLocation = false;
      let canSubmitQuotation = true;
      let canSubmitProductQuotation = true;
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith("Bearer ")) {
        try {
          const jwt = await import("jsonwebtoken");
          const config = (await import("../../config")).default;
          const decoded: any = jwt.default.verify(
            authHeader.split(" ")[1],
            config.jwt_access_secret as string
          );
          const uid = decoded?._id || decoded?.userId;
          if ((decoded?.role === "buyer" || decoded?.role === "customer") && uid) {
            filter = { buyerId: uid };
          } else if (decoded?.role === "vendor" && uid) {
            const { ShopModel } = await import("../shop/shop.model");
            const shop = await ShopModel.findOne({ vendorId: uid }).lean();
            if (shop) {
              filter = {
                $or: [
                  { targetShopId: { $exists: false } },
                  { targetShopId: null },
                  { targetShopId: shop._id },
                  { buyerId: uid },
                ],
              };
              if ((shop as any).tier) {
                const { VendorTierModel } = await import("../vendorTier/vendorTier.model");
                const tierDoc = await VendorTierModel.findOne({ slug: (shop as any).tier }).lean();
                if (tierDoc && (tierDoc as any).canViewRfqBuyerInfo === false) {
                  hideBuyerInfo = true;
                }
                if (tierDoc && (tierDoc as any).canViewRfqBuyerName === false) {
                  hideBuyerName = true;
                }
                if (tierDoc && (tierDoc as any).canViewRfqBuyerPhone === false) {
                  hideBuyerPhone = true;
                }
                if (tierDoc && (tierDoc as any).canViewRfqBuyerEmail === false) {
                  hideBuyerEmail = true;
                }
                if (tierDoc && (tierDoc as any).canViewRfqBuyerLocation === false) {
                  hideBuyerLocation = true;
                }
                if (tierDoc && (tierDoc as any).canSubmitRfqQuotation === false) {
                  canSubmitQuotation = false;
                }
                if (tierDoc && (tierDoc as any).canSubmitProductQuotation === false) {
                  canSubmitProductQuotation = false;
                }
              }
            }
          }
        } catch {
          // ignore invalid token for public/vendor feed
        }
      }
      const list = await RFQModel.find(filter)
        .sort({ createdAt: -1 })
        .populate("buyerId", "name email companyName contactNo role country countryCode countryFlag address image")
        .populate("proposals.vendorId", "name email contactNo")
        .populate("proposals.shopId", "basicInfo.name shopSetting.contactNo")
        .lean();

      const finalData = list.map((item: any) => {
        const buyerCountry =
          item.buyerCountry ||
          item.buyerId?.country ||
          item.buyerId?.address?.country ||
          "";
        const buyerCountryCode =
          item.buyerCountryCode || item.buyerId?.countryCode || "";
        const buyerCountryFlag =
          item.buyerCountryFlag ||
          item.buyerId?.countryFlag ||
          (buyerCountryCode
            ? `https://flagcdn.com/w40/${String(buyerCountryCode).toLowerCase()}.png`
            : "");

        return {
          ...item,
          buyerCountry,
          buyerCountryCode,
          buyerCountryFlag,
          canSubmitQuotation,
          canSubmitProductQuotation,
          ...(hideBuyerLocation ? { deliveryLocation: "Hidden" } : {}),
          ...(item.buyerId
            ? {
                buyerId: {
                  ...item.buyerId,
                  country: buyerCountry,
                  countryCode: buyerCountryCode,
                  countryFlag: buyerCountryFlag,
                  name: hideBuyerName ? "Hidden" : item.buyerId.name,
                  contactNo:
                    hideBuyerInfo || hideBuyerPhone
                      ? "Hidden"
                      : item.buyerId.contactNo,
                  email:
                    hideBuyerInfo || hideBuyerEmail
                      ? "Hidden"
                      : item.buyerId.email,
                  companyName: hideBuyerInfo ? "Hidden" : item.buyerId.companyName,
                },
              }
            : {}),
        };
      });

      res.status(200).json({
        success: true,
        message: "RFQs fetched successfully",
        data: finalData,
      });
    } catch (err) {
      next(err);
    }
  }
);

// Post inquiry/RFQ on timeline (B2B Buyer, Customer, Admin)
router.post(
  "/",
  multerUpload.array("images", 5),
  RFQControllers.createRFQ
);

// View timeline (Vendor tier checked inside controller, Admin can always see)
router.get(
  "/timeline",
  auth("vendor", "admin", "super-admin"),
  RFQControllers.getTimelinePosts
);

// Submit quotation by vendor
router.post(
  "/:rfqId/quote",
  RFQControllers.submitQuotation
);

router.get("/:id", auth("vendor", "customer", "admin", "super-admin"), RFQControllers.getSingleRFQ);

router.patch(
  "/:id/status",
  auth("customer", "admin", "super-admin"),
  RFQControllers.updateRFQStatus
);

router.patch(
  "/:id",
  auth("customer", "admin", "super-admin"),
  async (req, res, next) => {
    try {
      const { RFQModel } = await import("./rfq.model");
      const updated = await RFQModel.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
      });
      res.status(200).json({
        success: true,
        message: "RFQ updated successfully",
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.delete(
  "/:id",
  auth("customer", "admin", "super-admin"),
  async (req, res, next) => {
    try {
      const { RFQModel } = await import("./rfq.model");
      await RFQModel.findByIdAndDelete(req.params.id);
      res.status(200).json({
        success: true,
        message: "RFQ deleted successfully",
      });
    } catch (err) {
      next(err);
    }
  }
);

export const RFQRoutes = router;

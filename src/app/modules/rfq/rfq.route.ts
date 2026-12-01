import { Router } from "express";
import auth from "../../middlewares/auth";
import { RFQControllers } from "./rfq.controller";

const router = Router();

// Get RFQs (Buyers see their own, Vendors/Admins see all open RFQs)
router.get(
  "/",
  async (req, res, next) => {
    try {
      const { RFQModel } = await import("./rfq.model");
      let filter: any = {};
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
          if (decoded?.role === "customer" && uid) {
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
                ],
              };
            }
          }
        } catch {
          // ignore invalid token for public/vendor feed
        }
      }
      const list = await RFQModel.find(filter)
        .sort({ createdAt: -1 })
        .populate("buyerId", "name email companyName contactNo")
        .populate("proposals.vendorId", "name email contactNo")
        .populate("proposals.shopId", "basicInfo.name shopSetting.contactNo");
      res.status(200).json({
        success: true,
        message: "RFQs fetched successfully",
        data: list,
      });
    } catch (err) {
      next(err);
    }
  }
);

// Post inquiry/RFQ on timeline (B2B Buyer, Customer, Admin)
router.post(
  "/",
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

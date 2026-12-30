import { Router } from "express";
import { SupportModel } from "./support.model";

const router = Router();

// Public: Submit Contact Us / Support message
router.post("/", async (req, res, next) => {
  try {
    const { name, email, phone, subject, message, role } = req.body;
    const created = await SupportModel.create({
      name,
      email,
      phone: phone || "",
      subject: subject || "General Support",
      message,
      role: role === "vendor" || role === "buyer" ? role : "guest",
      status: "pending",
    });
    res.status(201).json({
      success: true,
      message: "Support message submitted successfully!",
      data: created,
    });
  } catch (err) {
    next(err);
  }
});

// Admin: Get all support messages
router.get("/", async (_req, res, next) => {
  try {
    const list = await SupportModel.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({
      success: true,
      message: "Support messages fetched successfully",
      data: list,
    });
  } catch (err) {
    next(err);
  }
});

// Admin: Update status (pending / resolved)
router.patch("/:id", async (req, res, next) => {
  try {
    const { status } = req.body;
    const updated = await SupportModel.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.status(200).json({
      success: true,
      message: "Support status updated successfully",
      data: updated,
    });
  } catch (err) {
    next(err);
  }
});

// Admin: Delete support message
router.delete("/:id", async (req, res, next) => {
  try {
    await SupportModel.findByIdAndDelete(req.params.id);
    res.status(200).json({
      success: true,
      message: "Support message deleted successfully",
    });
  } catch (err) {
    next(err);
  }
});

export const SupportRoutes = router;

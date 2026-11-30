import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import httpStatus from "http-status";
import { VendorTierServices } from "./vendorTier.service";

const getAllTiers = catchAsync(async (req: Request, res: Response) => {
  const onlyActive = req.query.active === "true";
  const result = await VendorTierServices.getAllTiers(onlyActive);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Vendor tiers fetched successfully",
    data: result,
  });
});

const getTierById = catchAsync(async (req: Request, res: Response) => {
  const result = await VendorTierServices.getTierById(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Vendor tier fetched successfully",
    data: result,
  });
});

const createTier = catchAsync(async (req: Request, res: Response) => {
  const result = await VendorTierServices.createTier(req.body);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Vendor tier created successfully",
    data: result,
  });
});

const updateTier = catchAsync(async (req: Request, res: Response) => {
  const result = await VendorTierServices.updateTier(req.params.id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Vendor tier updated successfully",
    data: result,
  });
});

const deleteTier = catchAsync(async (req: Request, res: Response) => {
  const result = await VendorTierServices.deleteTier(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Vendor tier deleted successfully",
    data: result,
  });
});

const assignVendorTier = catchAsync(async (req: Request, res: Response) => {
  const { shopId, tierSlug } = req.body;
  const result = await VendorTierServices.assignVendorTier(shopId, tierSlug);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Vendor shop tier updated successfully",
    data: result,
  });
});

const getTierStatistics = catchAsync(async (req: Request, res: Response) => {
  const result = await VendorTierServices.getTierStatistics();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Vendor tier statistics retrieved successfully",
    data: result,
  });
});

export const VendorTierControllers = {
  getAllTiers,
  getTierById,
  createTier,
  updateTier,
  deleteTier,
  assignVendorTier,
  getTierStatistics,
};

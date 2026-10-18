import House from "../models/House.js";
import Tenant from "../models/Tenant.js";
import Allocation from "../models/Allocation.js";
import { createNotification } from "../services/notificationService.js";
import { getAuth } from "@clerk/express";

/* ----------------------------------
   ADD NEW ALLOCATION
----------------------------------- */
export const addAllocation = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    console.log("BODY:", req.body);

    const {
      tenantId,
      tenantName,
      phone,
      houseId,
      houseLocation,
      houseNumber,
      totalMembers,
      advanceAmount,
      rentAmount,
      rentDueDay,
      keyHandoverDate,
      vacateDate,
      notes,
    } = req.body;

    // 🔐 Make sure tenant belongs to logged-in user
    if (tenantId) {
      const tenant = await Tenant.findOne({
        _id: tenantId,
        userId,
      });

      if (!tenant) {
        return res.status(403).json({
          success: false,
          message: "You cannot allocate this tenant.",
        });
      }
    }

    // 🔐 Make sure house belongs to logged-in user
    const house = await House.findOne({
      _id: houseId,
      userId,
    });

    if (!house) {
      return res.status(403).json({
        success: false,
        message: "You cannot allocate this house.",
      });
    }

    // 🔐 Only check this user's allocations
    const alreadyAllocated = await Allocation.findOne({
      houseId,
      userId,
      status: "Active",
    });

    if (alreadyAllocated) {
      return res.status(400).json({
        success: false,
        message: "House already occupied",
      });
    }

    // Force type safety
    const parsedData = {
      userId,

      tenantId: tenantId || null,
      tenantName,
      phone,
      houseId,
      houseLocation,
      houseNumber,

      totalMembers: Number(totalMembers) || 1,
      advanceAmount: Number(advanceAmount) || 0,
      rentAmount: Number(rentAmount) || 0,
      rentDueDay: Number(rentDueDay) || 1,

      keyHandoverDate: keyHandoverDate ? new Date(keyHandoverDate) : new Date(),

      vacateDate: vacateDate ? new Date(vacateDate) : null,

      notes,
    };

    const newAllocation = new Allocation(parsedData);

    await newAllocation.save();

    await createNotification({
      userId,
      title: "New House Allocation",
      message: `${parsedData.tenantName} allocated to House ${parsedData.houseNumber}`,
      type: "success",
      priority: "Medium",
      tenantId: parsedData.tenantId,
      houseId: parsedData.houseId,
    });

    res.status(201).json({
      success: true,
      message: "Allocation created successfully",
      data: newAllocation,
    });
  } catch (error) {
    console.error("🔥 ADD ALLOCATION FAILED");
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create allocation",
      errorType: error.name || "UnknownError",
    });
  }
};

/* ----------------------------------
   MARK VACATED
----------------------------------- */
export const markVacated = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    const updated = await Allocation.findOneAndUpdate(
      {
        _id: req.params.id,
        userId,
      },
      {
        status: "Vacated",
        vacateDate: new Date(),
      },
      { new: true },
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Allocation not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Tenant vacated successfully",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ----------------------------------
   GET ALL ALLOCATIONS
----------------------------------- */

export const getAllAllocations = async (req, res) => {
  try {
    const { userId } = req.auth();

    console.log("📦 GET ALLOCATIONS USER:", userId ?? null);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in again.",
      });
    }

    const allocations = await Allocation.find({ userId })
      .populate("houseId", "houseNumber city")
      .sort({ createdAt: -1 });

    console.log("📋 ALLOCATIONS FOUND:", allocations.length);

    return res.status(200).json({
      success: true,
      data: allocations,
    });
  } catch (error) {
    console.error("Get all allocations error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
/* ----------------------------------
   GET SINGLE ALLOCATION
----------------------------------- */
export const getAllocationById = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    const data = await Allocation.findOne({
      _id: req.params.id,
      userId,
    })
      .populate("tenantId", "tenantName phone city state")
      .populate("houseId", "houseNumber city");

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Allocation not found",
      });
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ----------------------------------
   UPDATE ALLOCATION / VACATE
----------------------------------- */
export const updateAllocation = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    const updated = await Allocation.findOneAndUpdate(
      {
        _id: req.params.id,
        userId,
      },
      {
        status: "Vacated",
        vacateDate: req.body.vacateDate || new Date(),
      },
      { new: true },
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Allocation not found",
      });
    }

    await createNotification({
      title: "House Vacated",
      message: `${updated.tenantName} vacated House ${updated.houseNumber}`,
      type: "warning",
      userId,
    });

    res.status(200).json({
      success: true,
      message: "Tenant vacated successfully",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ----------------------------------
   VACATE TENANT
----------------------------------- */
export const vacateAllocation = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    const updated = await Allocation.findOneAndUpdate(
      {
        _id: req.params.id,
        userId,
      },
      {
        status: "Vacated",
        vacateDate: req.body.vacateDate || new Date(),
      },
      { new: true },
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Allocation not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Tenant vacated successfully",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ----------------------------------
   DELETE ALLOCATION
----------------------------------- */

export const deleteAllocation = async (req, res) => {
  try {
    console.log("DELETE_ALLOCATION_DIAGNOSTIC_V1");
    console.log("🗑️ DELETE ALLOCATION CONTROLLER RUNNING");

    const auth = req.auth();
    console.log("DELETE CONTROLLER AUTH:", {
      hasUserId: Boolean(auth?.userId),
      userId: auth?.userId ?? null,
    });
    const userId = auth?.userId;

    console.log("DELETE AUTH DEBUG:", {
      userId: userId ?? null,
      hasAuthorization: Boolean(req.headers.authorization),
    });

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in again.",
      });
    }

    const deleted = await Allocation.findOneAndDelete({
      _id: req.params.id,
      userId,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Allocation not found or access denied.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Allocation deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE ALLOCATION ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete allocation.",
    });
  }
};

/* ----------------------------------
   GET ALLOCATIONS BY TENANT
----------------------------------- */

export const getByTenant = async (req, res) => {
  try {
    const { userId } = getAuth(req);

    console.log("GET BY TENANT USER ID:", userId);
    console.log("TENANT ID:", req.params.id);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in again.",
      });
    }

    // Verify the selected tenant belongs to the logged-in user
    const tenant = await Tenant.findOne({
      _id: req.params.id,
      userId,
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    // Find this tenant's allocation history for this user
    const data = await Allocation.find({
      tenantId: req.params.id,
      userId,
    })
      .populate("tenantId", "tenantName phone")
      .populate("houseId", "houseNumber city")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Get allocations by tenant error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ----------------------------------
   GET HOUSES WITH STATUS
----------------------------------- */
export const getHousesWithStatus = async (req, res) => {
  try {
    // Get the signed-in Clerk user
    const auth = req.auth();
    const userId = auth?.userId;

    // Debug information
    console.log("HOUSES STATUS DEBUG:", {
      userId: userId ?? null,
      hasAuthHeader: Boolean(req.headers.authorization),
      database: House.db.name,
      collection: House.collection.name,
    });

    // Check authentication
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    // Find only houses belonging to this user
    const houses = await House.find({ userId });

    console.log("HOUSES FOUND:", houses.length);

    // Get each house's active allocation
    const result = await Promise.all(
      houses.map(async (house) => {
        const allocation = await Allocation.findOne({
          houseId: house._id,
          userId,
          status: "Active",
        }).populate("tenantId", "tenantName");

        return {
          ...house._doc,
          status: allocation ? "occupied" : "vacant",
          tenantName: allocation?.tenantId?.tenantName || null,
        };
      }),
    );

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error fetching houses with status:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

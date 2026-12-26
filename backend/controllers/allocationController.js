import mongoose from "mongoose";
import House from "../models/House.js";
import Tenant from "../models/Tenant.js";
import Allocation from "../models/Allocation.js";
import { createNotification } from "../services/notificationService.js";

// Identify houses that allow multiple active tenants
const isSharedGroupLiving = (house) => {
  const suitability = String(house.suitableFor || "")
    .trim()
    .toLowerCase();

  return suitability.includes("shared") || suitability.includes("group living");
};

const allowsMultipleTenants = (house) => {
  const suitability = String(house.suitableFor || "")
    .trim()
    .toLowerCase();

  return (
    suitability.includes("bachelor") ||
    suitability.includes("bachelorette") ||
    isSharedGroupLiving(house)
  );
};

const getEffectiveCapacity = (house) => {
  if (!allowsMultipleTenants(house)) return 1;
  const parsed = Math.floor(Number(house.capacity));
  if (Number.isFinite(parsed) && parsed >= 1) return parsed;
  // Backward compatibility: bachelor/bachelorette without explicit capacity stay open
  return isSharedGroupLiving(house) ? 1 : null;
};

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

    if (!houseId || !mongoose.isValidObjectId(houseId)) {
      return res.status(400).json({
        success: false,
        message: "A valid house ID is required.",
      });
    }

    if (tenantId && !mongoose.isValidObjectId(tenantId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant ID.",
      });
    }

    const parsedRent = Number(rentAmount);
    const parsedAdvance = Number(advanceAmount ?? 0);
    const parsedMembers = Number(totalMembers ?? 1);
    const parsedDueDay = Number(rentDueDay ?? 1);

    if (
      rentAmount === undefined ||
      rentAmount === null ||
      String(rentAmount).trim() === "" ||
      !Number.isFinite(parsedRent) ||
      parsedRent < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid rent amount is required.",
      });
    }

    if (
      !Number.isFinite(parsedAdvance) ||
      parsedAdvance < 0 ||
      !Number.isInteger(parsedMembers) ||
      parsedMembers < 1 ||
      !Number.isInteger(parsedDueDay) ||
      parsedDueDay < 1 ||
      parsedDueDay > 31
    ) {
      return res.status(400).json({
        success: false,
        message: "Check the advance, member count, and rent due day.",
      });
    }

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

    //for duplicate allocation check
    if (tenantId) {
      const existingTenantAllocation = await Allocation.findOne({
        tenantId,
        userId,
        status: "Active",
      });

      if (existingTenantAllocation) {
        return res.status(400).json({
          success: false,
          message: "This tenant already has an active allocation.",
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

    // Do not allow allocation if the owner has closed this house.
    if (house.allocationClosed === true) {
      return res.status(400).json({
        success: false,
        message: "Allocation is closed for this house.",
      });
    }

    // Regular houses allow only one active allocation.
    // Bachelor/Bachelorette/Shared houses allow multiple active allocations up to capacity.
    const sharedHouse = allowsMultipleTenants(house);
    const maxCapacity = getEffectiveCapacity(house);

    if (!sharedHouse) {
      const alreadyAllocated = await Allocation.findOne({
        houseId: house._id,
        userId,
        status: "Active",
        isDeleted: { $ne: true },
      });

      if (alreadyAllocated) {
        return res.status(400).json({
          success: false,
          message: "This regular house already has an active tenant.",
        });
      }
    } else if (maxCapacity !== null) {
      const activeCount = await Allocation.countDocuments({
        houseId: house._id,
        userId,
        status: "Active",
        isDeleted: { $ne: true },
      });

      if (activeCount >= maxCapacity) {
        return res.status(400).json({
          success: false,
          message: `This shared property has reached its maximum capacity of ${maxCapacity}.`,
        });
      }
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

      totalMembers: parsedMembers,
      advanceAmount: parsedAdvance,
      rentAmount: parsedRent,
      rentDueDay: parsedDueDay,

      keyHandoverDate: keyHandoverDate ? new Date(keyHandoverDate) : new Date(),

      vacateDate: vacateDate ? new Date(vacateDate) : null,

      notes,
    };

    const newAllocation = new Allocation(parsedData);

    await newAllocation.save();

    if (parsedData.tenantId) {
      await Tenant.findOneAndUpdate(
        { _id: parsedData.tenantId, userId },
        {
          $set: {
            status: "Active",
            occupiedDate: parsedData.keyHandoverDate,
            vacatedDate: null,
          },
        },
      );
    }

    try {
      await createNotification({
        userId,
        title: "New House Allocation",
        message: `${parsedData.tenantName} allocated to House ${parsedData.houseNumber}`,
        type: "success",
        priority: "Medium",
        tenantId: parsedData.tenantId,
        houseId: parsedData.houseId,
      });
    } catch (notificationError) {
      console.error(
        "Allocation saved, but notification creation failed:",
        notificationError,
      );
    }

    return res.status(201).json({
      success: true,
      message: "Allocation created successfully",
      data: newAllocation,
    });
  } catch (error) {
    console.error(" ADD ALLOCATION FAILED");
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

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in again.",
      });
    }

    const allocations = await Allocation.find({
      userId,
      isDeleted: { $ne: true },
    })
      .populate({
        path: "houseId",
        match: { userId },
        select: "houseNumber city",
      })
      .populate({
        path: "tenantId",
        match: { userId },
        select: "tenantName phone photoFile",
      })
      .sort({ createdAt: -1 });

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
      .populate({
        path: "tenantId",
        match: { userId },
        select: "tenantName phone city state photoFile",
      })
      .populate({
        path: "houseId",
        match: { userId },
        select: "houseNumber city",
      });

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
    try {
      await createNotification({
        title: "House Vacated",
        message: `${updated.tenantName} vacated House ${updated.houseNumber}`,
        type: "warning",
        userId,
      });
    } catch (notificationError) {
      console.error("Error creating notification:", notificationError);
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

/* ----------------------------------
 DELETE ALLOCATION
  
----------------------------------- */
export const deleteAllocation = async (req, res) => {
  try {
    const { userId } = req.auth();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in again.",
      });
    }

    const allocation = await Allocation.findOneAndUpdate(
      {
        _id: req.params.id,
        userId,
        isDeleted: { $ne: true },
      },
      {
        $set: {
          isDeleted: true,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!allocation) {
      return res.status(404).json({
        success: false,
        message: "Allocation not found or access denied.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Allocation removed from current records. Payment history and receipts are preserved.",
    });
  } catch (error) {
    console.error("SOFT DELETE ALLOCATION ERROR:", error);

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
    const { userId } = req.auth();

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
      .populate({
        path: "tenantId",
        match: { userId },
        select: "tenantName phone photoFile",
      })
      .populate({
        path: "houseId",
        match: { userId },
        select: "houseNumber city",
      })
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

    // Check authentication
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    // Find only houses belonging to this user
    const houses = await House.find({ userId });

    // Get each house's active allocation

    // Get every active allocation for each house.
    const result = await Promise.all(
      houses.map(async (house) => {
        const activeAllocations = await Allocation.find({
          houseId: house._id,
          userId,
          status: "Active",
          isDeleted: { $ne: true },
        }).select("tenantId tenantName");

        const sharedHouse = allowsMultipleTenants(house);
        const maxCapacity = getEffectiveCapacity(house);
        const activeTenantCount = activeAllocations.length;
        const vacantSlots =
          maxCapacity !== null ? Math.max(0, maxCapacity - activeTenantCount) : null;
        const isFull = maxCapacity !== null && activeTenantCount >= maxCapacity;

        let status = "vacant";

        if (house.allocationClosed === true) {
          status = "closed";
        } else if (sharedHouse && activeTenantCount > 0) {
          status = isFull ? "occupied" : "partially-occupied";
        } else if (activeTenantCount > 0) {
          status = "occupied";
        }

        return {
          ...house.toObject(),
          status,
          allowsMultipleTenants: sharedHouse,
          capacity: maxCapacity,
          occupiedSlots: activeTenantCount,
          vacantSlots,
          isFull,
          allocationClosed: house.allocationClosed === true,
          activeTenantCount,
          tenantNames: activeAllocations.map(
            (allocation) => allocation.tenantName,
          ),
          tenantName: activeAllocations[0]?.tenantName || null,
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

/* ----------------------------------
   CLOSE / REOPEN HOUSE ALLOCATION
----------------------------------- */
export const setHouseAllocationStatus = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { houseId } = req.params;
    const { closed } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    if (typeof closed !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "The closed field must be true or false.",
      });
    }

    // Ownership check: update only this user's house.
    const house = await House.findOneAndUpdate(
      { _id: houseId, userId },
      { $set: { allocationClosed: closed } },
      { new: true, runValidators: true },
    );

    if (!house) {
      return res.status(404).json({
        success: false,
        message: "House not found or access denied.",
      });
    }

    return res.status(200).json({
      success: true,
      message: closed
        ? "New allocations have been closed."
        : "House allocation has been reopened.",
      data: {
        houseId: house._id,
        allocationClosed: house.allocationClosed,
      },
    });
  } catch (error) {
    console.error("Set house allocation status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update allocation status.",
    });
  }
};

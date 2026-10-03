import House from "../models/House.js";
import Allocation from "../models/Allocation.js";
import { createNotification } from "../services/notificationService.js";
/* ----------------------------------
   ADD NEW ALLOCATION
----------------------------------- */
export const addAllocation = async (req, res) => {
  try {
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
      advance,
      keyHandoverDate,
      vacateDate,
      notes,
    } = req.body;

    // 🔥 FORCE TYPE SAFETY (IMPORTANT)
    const parsedData = {
      tenantId,
      tenantName,
      phone,
      houseId,
      houseLocation,
      houseNumber,
      totalMembers: Number(totalMembers),
      advanceAmount: Number(advanceAmount),
      rentAmount: Number(rentAmount),
      rentDueDay: Number(rentDueDay),
      keyHandoverDate: keyHandoverDate ? new Date(keyHandoverDate) : new Date(),
      vacateDate: vacateDate ? new Date(vacateDate) : null,
      notes,
    };

    const alreadyAllocated = await Allocation.findOne({
      houseId,
      status: "Active",
    });

    if (alreadyAllocated) {
      return res.status(400).json({
        message: "House already occupied",
      });
    }
    console.log("📦 REQUEST BODY:", req.body);
    console.log("📦 REQUEST BODY:", JSON.stringify(req.body, null, 2));
    const newAllocation = new Allocation(parsedData);

    await newAllocation.save();

    console.log("➡️ Before{ createNotification}");

    await { createNotification }({
      title: "New House Allocation",
      message: `${parsedData.tenantName} occupied House ${parsedData.houseNumber}`,
      type: "success",
    });

    console.log("➡️ After{ createNotification}");

    res.status(201).json({
      success: true,
      message: "Allocation created successfully",
      data: newAllocation,
    });
  } catch (error) {
    console.error("🔥 FULL ERROR:", error);
    console.error("🔥 ERROR STACK:", error.stack);

    return res.status(500).json({
      success: false,
      message: error.message,
      stack: error.stack,
    });
  }
};

export const markVacated = async (req, res) => {
  try {
    const updated = await Allocation.findByIdAndUpdate(
      req.params.id,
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
    const allocations = await Allocation.find()
      .populate("houseId", "houseNumber city")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: allocations,
    });
  } catch (error) {
    res.status(500).json({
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
    const data = await Allocation.findById(req.params.id).populate(
      "tenantId",
      "tenantName phone city state",
    );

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
   UPDATE ALLOCATION
----------------------------------- */
export const updateAllocation = async (req, res) => {
  try {
    const updated = await Allocation.findByIdAndUpdate(
      req.params.id,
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

    await { createNotification }({
      title: "House Vacated",
      message: `${updated.tenantName} vacated House ${updated.houseNumber}`,
      type: "warning",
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

// const deleteAllocation = async (id) => {
//   if (!window.confirm("Are you sure you want to delete?")) return;

//   try {
//     await axios.delete(`https://rentapp-api-vxdq.onrender.com/api/allocation/delete/${id}`);

//     toast.success("Deleted successfully");
//     fetchAllocations();
//   } catch (error) {
//     toast.error("Delete failed");
//   }
// };

/* ----------------------------------
   VACATE TENANT
----------------------------------- */
export const vacateAllocation = async (req, res) => {
  try {
    const updated = await Allocation.findByIdAndUpdate(
      req.params.id,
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
    const deleted = await Allocation.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Allocation not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Allocation deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getByTenant = async (req, res) => {
  try {
    const data = await Allocation.find({
      tenantId: req.params.id,
    })
      .populate("tenantId", "tenantName phone")
      .populate("houseId", "houseNumber city");

    res.json({ data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getHousesWithStatus = async (req, res) => {
  try {
    const houses = await House.find();

    const result = await Promise.all(
      houses.map(async (house) => {
        const allocation = await Allocation.findOne({
          houseId: house._id,
          status: "Active",
        }).populate("tenantId", "tenantName"); //

        return {
          ...house._doc,
          status: allocation ? "occupied" : "vacant",
          tenantName: allocation?.tenantId?.tenantName || null,
        };
      }),
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

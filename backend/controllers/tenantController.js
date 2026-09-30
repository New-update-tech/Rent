import Tenant from "../models/Tenant.js";
import Allocation from "../models/Allocation.js";
import House from "../models/House.js";
import { createNotification } from "../utils/createNotification.js";

export const addTenant = async (req, res) => {
  try {
    const newTenant = new Tenant({
      tenantName: req.body.tenantName,
      phone: req.body.phone,
      relativeNumber: req.body.relativeNumber,
      houseNumber: req.body.houseNumber,
      doorNumber: req.body.doorNumber,
      address: req.body.address,
      city: req.body.city,
      state: req.body.state,
      religion: req.body.religion,
      workingLocation: req.body.workingLocation,
      monthlyRent: req.body.monthlyRent || 0,
      advanceAmount: req.body.advanceAmount,
      totalMembers: req.body.totalMembers,
      joinDate: req.body.joinDate,
      nationality: req.body.nationality,
      maritalStatus: req.body.maritalStatus,

      aadharFile: req.files?.aadharFile?.[0]?.filename || "",
      panFile: req.files?.panFile?.[0]?.filename || "",
      rationFile: req.files?.rationFile?.[0]?.filename || "",
      idFile: req.files?.idFile?.[0]?.filename || "",
      photoFile: req.files?.photoFile?.[0]?.filename || "",
    });

    await newTenant.save();
    await { createNotification }({
      title: "New Tenant Added",
      message: `${newTenant.tenantName} has been added successfully.`,
      type: "Tenant",
      priority: "Low",
      tenantId: newTenant._id,
    });

    res.status(201).json({
      success: true,
      message: "Tenant Added Successfully",
      data: newTenant,
    });
    console.log(req.body);
    console.log(req.files);
  } catch (error) {
    console.log("🔥 MESSAGE:", error.message);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getTenantList = async (req, res) => {
  try {
    const tenants = await Tenant.aggregate([
      {
        $lookup: {
          from: "allocations",
          localField: "_id",
          foreignField: "tenantId",
          as: "allocation",
        },
      },
      {
        $unwind: {
          path: "$allocation",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          totalMembers: "$allocation.totalMembers",
          rentAmount: "$allocation.rentAmount",
        },
      },
      {
        $project: {
          allocation: 0,
        },
      },
    ]);
    console.log(JSON.stringify(tenants, null, 2));
    res.json(tenants);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//get all tenants
export const getAllTenants = async (req, res) => {
  try {
    const tenants = await Tenant.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: tenants,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//get single tenant
export const getTenantById = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "tenant not found",
      });
    }

    res.status(200).json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//update tenant
export const updateTenant = async (req, res) => {
  try {
    const updatedTenant = await Tenant.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true },
    );

    if (!updatedTenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Tenant updated successfully",
      data: updatedTenant,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//delete tenant
export const deleteTenant = async (req, res) => {
  try {
    const deletedTenant = await Tenant.findByIdAndDelete(req.params.id);

    if (!deletedTenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Tenant deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get complete tenant summary
export const getTenantSummary = async (req, res) => {
  try {
    const { id } = req.params;

    // Get Tenant
    const tenant = await Tenant.findById(id);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    // Get Allocation + House
    const allocation = await Allocation.findOne({
      tenantId: id,
    }).populate("houseId");

    res.status(200).json({
      success: true,
      data: {
        tenant,
        allocation,
        house: allocation?.houseId || null,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

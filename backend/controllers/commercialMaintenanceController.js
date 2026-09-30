import CommercialMaintenance from "../models/CommercialMaintenance.js";

/* ==========================================
   Add Maintenance Expense
========================================== */

export const addMaintenance = async (req, res) => {
  try {
    const maintenance = await CommercialMaintenance.create(req.body);

    res.status(201).json({
      success: true,
      message: "Maintenance expense added successfully",
      maintenance,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ==========================================
   Get All Maintenance
========================================== */

export const getAllMaintenance = async (req, res) => {
  try {
    const maintenance = await CommercialMaintenance.find()
      .populate("propertyId")
      .sort({ expenseDate: -1 });

    res.json({
      success: true,
      maintenance,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ==========================================
   Get Single Maintenance
========================================== */

export const getMaintenanceById = async (req, res) => {
  try {
    const maintenance = await CommercialMaintenance.findById(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    ).populate("propertyId");

    if (!maintenance) {
      return res.status(404).json({
        success: false,
        message: "Maintenance not found",
      });
    }

    res.json({
      success: true,
      maintenance,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ==========================================
   Update Maintenance
========================================== */

export const updateMaintenance = async (req, res) => {
  try {
    const maintenance = await CommercialMaintenance.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
      },
    );

    if (!maintenance) {
      return res.status(404).json({
        success: false,
        message: "Maintenance not found",
      });
    }

    res.json({
      success: true,
      message: "Maintenance updated successfully",
      maintenance,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ==========================================
   Delete Maintenance
========================================== */

export const deleteMaintenance = async (req, res) => {
  try {
    const maintenance = await CommercialMaintenance.findByIdAndDelete(
      req.params.id,
    );

    if (!maintenance) {
      return res.status(404).json({
        success: false,
        message: "Maintenance not found",
      });
    }

    res.json({
      success: true,
      message: "Maintenance deleted successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

import CommercialLease from "../models/CommercialLease.js";
import CommercialProperty from "../models/CommercialProperty.js";
import BusinessTenant from "../models/BusinessTenant.js";

export const createLease = async (req, res) => {
  try {
    const {
      tenantId,
      propertyId,
      agreementDate,
      leaseStartDate,
      leaseEndDate,
      leaseType,
      notes,
    } = req.body;

    // Check Tenant
    const tenant = await BusinessTenant.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Business Tenant not found",
      });
    }

    // Check Property
    const property = await CommercialProperty.findById(propertyId);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    // Generate Lease Number
    const totalLeases = await CommercialLease.countDocuments();

    const year = new Date().getFullYear();

    const leaseNumber = `LEASE-${year}-${String(totalLeases + 1).padStart(4, "0")}`;

    const lease = await CommercialLease.create({
      leaseNumber,
      tenantId,
      propertyId,
      agreementDate,
      leaseStartDate,
      leaseEndDate,
      leaseType,
      notes,
    });

    res.status(201).json({
      success: true,
      message: "Lease created successfully",
      lease,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getLeases = async (req, res) => {
  try {
    const leases = await CommercialLease.find()
      .populate("tenantId")
      .populate("propertyId")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: leases.length,
      leases,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getLeaseById = async (req, res) => {
  try {
    const lease = await CommercialLease.findById(req.params.id)
      .populate("tenantId")
      .populate("propertyId");

    if (!lease) {
      return res.status(404).json({
        success: false,
        message: "Lease not found",
      });
    }

    res.json({
      success: true,
      lease,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateLease = async (req, res) => {
  try {
    const lease = await CommercialLease.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true },
    );

    if (!lease) {
      return res.status(404).json({
        success: false,
        message: "Lease not found",
      });
    }

    res.json({
      success: true,
      message: "Lease updated successfully",
      lease,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteLease = async (req, res) => {
  try {
    const lease = await CommercialLease.findById(req.params.id);

    if (!lease) {
      return res.status(404).json({
        success: false,
        message: "Lease not found",
      });
    }

    await lease.deleteOne();

    res.json({
      success: true,
      message: "Lease deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const renewLease = async (req, res) => {
  try {
    const lease = await CommercialLease.findById(req.params.id);

    if (!lease) {
      return res.status(404).json({
        success: false,
        message: "Lease not found",
      });
    }

    lease.renewalHistory.push({
      previousEndDate: lease.leaseEndDate,
      newEndDate: req.body.newEndDate,
      previousRent: lease.monthlyRent,
      newRent: req.body.monthlyRent,
      remarks: req.body.remarks,
      renewedBy: "Admin",
    });

    lease.leaseEndDate = req.body.newEndDate;
    lease.monthlyRent = req.body.monthlyRent;
    lease.status = "Renewed";

    await lease.save();

    res.json({
      success: true,
      message: "Lease renewed successfully",
      lease,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

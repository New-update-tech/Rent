import BusinessTenant from "../models/BusinessTenant.js";
import LeaseHistory from "../models/LeaseHistory.js";
//import { businessTypes, industries } from "../data/businessData";

export const addBusinessTenant = async (req, res) => {
  try {
    const tenantData = {
      ...req.body,

      gstCertificate: req.files?.gstCertificate?.[0]?.filename || "",

      panDocument: req.files?.panDocument?.[0]?.filename || "",

      incorporationCertificate:
        req.files?.incorporationCertificate?.[0]?.filename || "",

      tradeLicense: req.files?.tradeLicense?.[0]?.filename || "",

      companyLogo: req.files?.companyLogo?.[0]?.filename || "",

      idProofDocument: req.files?.idProofDocument?.[0]?.filename || "",
    };

    const tenant = new BusinessTenant(tenantData);

    await tenant.save();

    res.status(201).json({
      success: true,
      message: "Business Tenant Added Successfully",
      tenant,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===================================
// Get All Business Tenants
// ===================================

export const getBusinessTenants = async (req, res) => {
  try {
    const { search, businessType, industry, page = 1, limit = 10 } = req.query;

    let filter = {};

    // Search by Company Name
    if (search) {
      filter.companyName = {
        $regex: search,
        $options: "i",
      };
    }

    // Filter by Business Type
    if (businessType) {
      filter.businessType = businessType;
    }

    // Filter by Industry
    if (industry) {
      filter.industry = industry;
    }

    const total = await BusinessTenant.countDocuments(filter);

    const tenants = await BusinessTenant.find(filter)
      .populate("propertyId", "propertyName")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      total,
      currentPage: Number(page),
      totalPages: Math.ceil(total / limit),
      tenants,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getBusinessTenant = async (req, res) => {
  try {
    const tenant = await BusinessTenant.findById(req.params.id).populate(
      "propertyId",
    );

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Business tenant not found",
      });
    }

    res.status(200).json({
      success: true,
      tenant,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateBusinessTenant = async (req, res) => {
  try {
    const tenant = await BusinessTenant.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Business Tenant not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Business Tenant updated successfully.",
      tenant,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getBusinessTenantById = async (req, res) => {
  try {
    const tenant = await BusinessTenant.findById(req.params.id);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Business Tenant not found",
      });
    }

    res.json({
      success: true,
      tenant,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// export const deleteBusinessTenant = async (req, res) => {
//   try {
//     const tenant = await BusinessTenant.findById(req.params.id);

//     if (!tenant) {
//       return res.status(404).json({
//         success: false,
//         message: "Business Tenant not found",
//       });
//     }

//     await tenant.deleteOne();

//     res.json({
//       success: true,
//       message: "Business Tenant deleted successfully",
//     });
//   } catch (error) {
//     console.log(error);

//     res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

export const deleteBusinessTenant = async (req, res) => {
  try {
    const tenant = await BusinessTenant.findById(req.params.id);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Business Tenant not found",
      });
    }

    await BusinessTenant.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Business Tenant deleted successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const renewLease = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      leaseStartDate,
      leaseEndDate,
      monthlyRent,
      securityDeposit,
      rentDueDay,
      notes,
    } = req.body;

    // Find tenant
    const tenant = await BusinessTenant.findById(id);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Business Tenant not found",
      });
    }

    // Save current lease into history
    await LeaseHistory.create({
      businessTenant: tenant._id,
      propertyId: tenant.propertyId,
      leaseStartDate: tenant.leaseStartDate,
      leaseEndDate: tenant.leaseEndDate,
      monthlyRent: tenant.monthlyRent,
      securityDeposit: tenant.securityDeposit,
      rentDueDay: tenant.rentDueDay,
      notes,
    });

    // Update current lease
    tenant.leaseStartDate = leaseStartDate;
    tenant.leaseEndDate = leaseEndDate;
    tenant.monthlyRent = monthlyRent;
    tenant.securityDeposit = securityDeposit;
    tenant.rentDueDay = rentDueDay;
    tenant.leaseStatus = "Active";

    await tenant.save();

    res.status(200).json({
      success: true,
      message: "Lease renewed successfully",
      tenant,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Error renewing lease",
    });
  }
};

export const getLeaseHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const history = await LeaseHistory.find({
      businessTenant: id,
    })
      .populate("propertyId", "propertyName")
      .sort({ renewedAt: -1 });

    res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Error fetching lease history",
    });
  }
};

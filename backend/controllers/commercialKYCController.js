import BusinessTenant from "../models/BusinessTenant.js";
import { createNotification } from "../utils/createNotification.js";

export const getAllKYC = async (req, res) => {
  try {
    const tenants = await BusinessTenant.find()
      .select(
        "companyName gstCertificate panDocument tradeLicense incorporationCertificate companyLogo kycStatus",
      )
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      total: tenants.length,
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

export const getKYCById = async (req, res) => {
  console.log("Requested ID:", req.params.id);

  try {
    const tenant = await BusinessTenant.findById(req.params.id);

    console.log("Tenant Found:", tenant);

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
    console.error("KYC Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const verifyKYC = async (req, res) => {
  try {
    const tenant = await BusinessTenant.findById(req.params.id);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    tenant.kycStatus = "Verified";
    tenant.verifiedDate = new Date();
    tenant.verifiedBy = req.body.verifiedBy || "Admin";
    tenant.rejectionReason = "";

    await tenant.save();

    await createNotification({
      title: "KYC Verified",
      message: `${tenant.companyName} KYC has been verified.`,
      type: "Commercial",
    });

    res.json({
      success: true,
      message: "KYC verified successfully",
      tenant,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const rejectKYC = async (req, res) => {
  try {
    const tenant = await BusinessTenant.findById(req.params.id);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    tenant.kycStatus = "Rejected";
    tenant.rejectionReason = req.body.reason || "";
    tenant.verifiedBy = "";
    tenant.verifiedDate = null;

    await tenant.save();

    await createNotification({
      title: "KYC Rejected",
      message: `${tenant.companyName} KYC was rejected.`,
      type: "Commercial",
    });

    res.json({
      success: true,
      message: "KYC rejected successfully",
      tenant,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

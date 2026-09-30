import CommercialRentPayment from "../models/CommercialRentPayment.js";
import BusinessTenant from "../models/BusinessTenant.js";
import CommercialLease from "../models/CommercialLease.js";
import { createNotification } from "../utils/createNotification.js";
import { generateReceiptNumber } from "../utils/generateReceiptNumber.js";

// =============================
// Helper function (used by API & Cron)
// =============================
export const generateCommercialRent = async () => {
  const today = new Date();

  const month = today.getMonth() + 1;
  const year = today.getFullYear();

  const activeLeases = await CommercialLease.find({
    leaseStatus: "Active",
  })
    .populate("tenantId")
    .populate("propertyId");

  for (const lease of activeLeases) {
    const exists = await CommercialRentPayment.findOne({
      leaseId: lease._id,
      month,
      year,
    });

    if (exists) continue;

    const dueDate = new Date(year, month - 1, lease.rentDueDay || 5);

    await CommercialRentPayment.create({
      leaseId: lease._id,

      businessTenant: lease.tenantId._id,

      propertyId: lease.propertyId._id,

      companyName: lease.tenantId.companyName,

      month,

      year,

      dueDate,

      monthlyRent: rent,

      maintenanceCharge: maintenance,

      gstAmount,

      totalAmount,

      paidAmount: 0,

      balanceAmount: totalAmount,

      status: "Pending",
    });

    await createNotification({
      title: "Commercial Rent Generated",
      message: `${lease.tenantId.companyName}'s rent generated.`,
      type: "Commercial",
    });
  }
};

export const generateMonthlyCommercialRent = async () => {
  try {
    const today = new Date();

    const month = today.getMonth() + 1;
    const year = today.getFullYear();

    // Get all active leases
    const activeLeases = await CommercialLease.find({
      leaseStatus: "Active",
    })
      .populate("tenantId")
      .populate("propertyId");

    for (const lease of activeLeases) {
      // Check if payment already exists
      const exists = await CommercialRentPayment.findOne({
        leaseId: lease._id,
        month,
        year,
      });

      if (exists) continue;

      // Calculate due date
      const dueDate = new Date(year, month - 1, lease.rentDueDay || 5);

      // Create payment
      await CommercialRentPayment.create({
        leaseId: lease._id,

        businessTenant: lease.tenantId._id,

        propertyId: lease.propertyId._id,

        companyName: lease.tenantId.companyName,

        month,

        year,

        dueDate,

        monthlyRent: rent,

        maintenanceCharge: maintenance,

        gstAmount,

        totalAmount,

        paidAmount: 0,

        balanceAmount: totalAmount,

        status: "Pending",
      });

      // Notification
      await createNotification({
        title: "Commercial Rent Generated",

        message: `${lease.tenantId.companyName}'s rent for ${month}/${year} has been generated.`,

        type: "Commercial",
      });
    }

    console.log("✅ Commercial Rent Generated");
  } catch (error) {
    console.log(error);
  }
};

/* ======================================================
   Get All Commercial Rent Payments
====================================================== */

export const getCommercialRentPayments = async (req, res) => {
  try {
    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.month) {
      filter.month = Number(req.query.month);
    }

    if (req.query.year) {
      filter.year = Number(req.query.year);
    }

    let payments = await CommercialRentPayment.find(filter)
      .populate("companyId")
      .populate("propertyId");

    // Search by company
    if (req.query.search?.trim()) {
      const search = req.query.search.trim().toLowerCase();

      payments = payments.filter((payment) =>
        payment.companyId?.companyName?.toLowerCase().includes(search),
      );
    }

    // Search by property
    if (req.query.property?.trim()) {
      const property = req.query.property.trim().toLowerCase();

      payments = payments.filter((payment) =>
        payment.propertyId?.propertyName?.toLowerCase().includes(property),
      );
    }

    res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ======================================================
   Get Single Payment
====================================================== */

export const getCommercialPaymentById = async (req, res) => {
  try {
    const payment = await CommercialRentPayment.findById(req.params.id)
      .populate("companyId")
      .populate("propertyId");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    res.status(200).json({
      success: true,
      payment,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ======================================================
   Receive Commercial Rent
====================================================== */

export const receiveCommercialRent = async (req, res) => {
  try {
    const { paymentId, amount, paymentMethod, paymentDate, remarks } = req.body;

    const payment = await CommercialRentPayment.findById(paymentId);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found",
      });
    }

    // Generate Receipt Number
    const now = new Date();

    const year = now.getFullYear();

    const month = String(now.getMonth() + 1).padStart(2, "0");

    const latestReceipt = await CommercialRentPayment.findOne({
      receiptNumber: {
        $regex: `^CRCP-${year}${month}`,
      },
    }).sort({ createdAt: -1 });

    let sequence = 1;

    if (latestReceipt) {
      const lastSequence = parseInt(latestReceipt.receiptNumber.split("-")[2]);

      sequence = lastSequence + 1;
    }

    const receiptNumber = `CRCP-${year}${month}-${String(sequence).padStart(
      4,
      "0",
    )}`;

    // Update Payment

    payment.paidAmount += Number(amount);

    payment.balanceAmount = payment.monthlyRent - payment.paidAmount;

    payment.paymentMethod = paymentMethod;

    payment.paymentDate = paymentDate;

    payment.remarks = remarks;

    payment.receiptNumber = receiptNumber;

    // Update Status

    if (payment.balanceAmount <= 0) {
      payment.status = "Paid";
      payment.balanceAmount = 0;
    } else if (payment.paidAmount > 0) {
      payment.status = "Partial";
    } else {
      payment.status = "Pending";
    }

    await payment.save();

    res.status(200).json({
      success: true,
      message: "Commercial rent received successfully",
      payment,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ======================================================
   Delete Payment
====================================================== */

export const deleteCommercialPayment = async (req, res) => {
  try {
    await CommercialRentPayment.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Payment deleted successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const receiveCommercialPayment = async (req, res) => {
  try {
    const payment = await CommercialRentPayment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    const amountReceived = Number(req.body.paidAmount);

    payment.paidAmount += amountReceived;
    payment.balanceAmount -= amountReceived;

    payment.paymentMethod = req.body.paymentMethod;
    payment.transactionId = req.body.transactionId;
    payment.remarks = req.body.remarks;
    payment.paymentDate = new Date();

    if (payment.balanceAmount <= 0) {
      payment.balanceAmount = 0;
      payment.status = "Paid";
    } else {
      payment.status = "Partial";
    }

    if (!payment.receiptNumber) {
      payment.receiptNumber = generateReceiptNumber();
    }

    payment.receiptGeneratedAt = new Date();

    await payment.save();

    res.json({
      success: true,
      message: "Payment received successfully",
      payment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getCommercialPaymentHistory = async (req, res) => {
  try {
    const payments = await CommercialRentPayment.find({
      businessTenant: req.params.id,
    })
      .populate("propertyId")
      .sort({ year: -1, month: -1 });

    res.json({
      success: true,
      payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

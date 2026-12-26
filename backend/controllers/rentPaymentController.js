import Allocation from "../models/Allocation.js";
import RentPayment from "../models/RentPayment.js";
import PaymentHistory from "../models/PaymentHistory.js";
import { createNotification } from "../utils/createNotification.js";
import { getAuth } from "@clerk/express";

const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const formatPaymentRow = (payment, allocation, month, year) => ({
  _id: payment._id,
  allocationId: allocation._id,
  tenantId: allocation.tenantId?._id || allocation.tenantId || null,
  tenantName: allocation.tenantName,
  phone: allocation.phone || allocation.tenantId?.phone || "",
  houseId: allocation.houseId?._id || null,
  houseNumber: allocation.houseId?.houseNumber || "",
  doorNumber: allocation.houseId?.doorNumber || "",
  propertyName: allocation.houseId?.propertyName || "",
  address: allocation.houseId?.address || "",
  city: allocation.houseId?.city || "",
  ebNumber: allocation.houseId?.ebNumber || "",
  receiptNumber: payment.receiptNumber || "",
  rentAmount: Number(payment.rentAmount ?? allocation.rentAmount ?? 0),
  paidAmount: Number(payment.paidAmount ?? 0),
  dueAmount: Number(payment.dueAmount ?? 0),
  status: payment.status || "Pending",
  paymentMethod: payment.paymentMethod || "",
  paymentDate: payment.paymentDate || null,
  remarks: payment.remarks || "",
  month,
  year,
  monthLabel: `${MONTH_LABELS[month - 1] || `Month ${month}`} ${year}`,
});

// Get Rent Payment Dashboard (supports optional ?month=&year= query params)
export const getRentPayments = async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const now = new Date();
    const parsedMonth = Number(req.query.month);
    const parsedYear = Number(req.query.year);
    const targetMonth =
      Number.isInteger(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12
        ? parsedMonth
        : now.getMonth() + 1;
    const targetYear =
      Number.isInteger(parsedYear) && parsedYear >= 2000 && parsedYear <= 2100
        ? parsedYear
        : now.getFullYear();

    const allocations = await Allocation.find({
      userId,
      status: "Active",
      isDeleted: { $ne: true },
    })
      .populate("tenantId")
      .populate("houseId");

    const result = [];

    for (const allocation of allocations) {
      if (!allocation.houseId) {
        console.warn(
          "Skipping allocation with missing house:",
          allocation._id.toString(),
        );
        continue;
      }

      let payment = await RentPayment.findOne({
        allocationId: allocation._id,
        month: targetMonth,
        year: targetYear,
      });

      if (!payment && allocation.tenantId) {
        payment = await RentPayment.create({
          tenantId: allocation.tenantId._id,
          allocationId: allocation._id,
          month: targetMonth,
          year: targetYear,
          rentAmount: allocation.rentAmount,
          paidAmount: 0,
          dueAmount: allocation.rentAmount,
          status: "Pending",
        });
      }

      if (!payment) continue;

      result.push(formatPaymentRow(payment, allocation, targetMonth, targetYear));
    }

    return res.json({
      success: true,
      month: targetMonth,
      year: targetYear,
      data: result,
    });
  } catch (error) {
    console.error("Get rent payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch rent payments",
    });
  }
};

// Monthly Rent Summary (for Excel/CSV export and summary view)
export const getMonthlyRentSummary = async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const now = new Date();
    const parsedMonth = Number(req.query.month);
    const parsedYear = Number(req.query.year);
    const targetMonth =
      Number.isInteger(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12
        ? parsedMonth
        : now.getMonth() + 1;
    const targetYear =
      Number.isInteger(parsedYear) && parsedYear >= 2000 && parsedYear <= 2100
        ? parsedYear
        : now.getFullYear();

    const parsedTaxRate = Number(req.query.taxRate ?? 0);
    const taxRate =
      Number.isFinite(parsedTaxRate) && parsedTaxRate >= 0 && parsedTaxRate <= 100
        ? parsedTaxRate
        : 0;

    // Include active allocations and allocations that were active during the target month
    const periodStart = new Date(targetYear, targetMonth - 1, 1);
    const periodEnd = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);

    const allocations = await Allocation.find({
      userId,
      isDeleted: { $ne: true },
      keyHandoverDate: { $lte: periodEnd },
      $or: [
        { status: "Active" },
        { vacateDate: { $gte: periodStart } },
      ],
    })
      .populate("tenantId")
      .populate("houseId")
      .sort({ createdAt: -1 });

    const existingPayments = await RentPayment.find({
      allocationId: { $in: allocations.map((a) => a._id) },
      month: targetMonth,
      year: targetYear,
    }).lean();

    const paymentByAllocation = new Map(
      existingPayments.map((p) => [String(p.allocationId), p]),
    );

    const rows = allocations.map((allocation) => {
      const payment = paymentByAllocation.get(String(allocation._id));
      const rentAmount = Number(payment?.rentAmount ?? allocation.rentAmount ?? 0);
      const paidAmount = Number(payment?.paidAmount ?? 0);
      const dueAmount = payment
        ? Number(payment.dueAmount ?? Math.max(0, rentAmount - paidAmount))
        : rentAmount;
      const status = payment?.status || (dueAmount === 0 ? "Paid" : "Not Paid");
      const normalizedStatus =
        status === "Paid" || (paidAmount > 0 && dueAmount === 0)
          ? "Paid"
          : status === "Partial" || (paidAmount > 0 && dueAmount > 0)
            ? "Partial"
            : "Not Paid";

      const taxAmount = Number(((rentAmount * taxRate) / 100).toFixed(2));
      const totalAmount = Number((rentAmount + taxAmount).toFixed(2));
      const monthLabel = `${MONTH_LABELS[targetMonth - 1]} ${targetYear}`;

      return {
        _id: payment?._id || `virtual-${allocation._id}-${targetYear}-${targetMonth}`,
        rentPaymentId: payment?._id || null,
        allocationId: allocation._id,
        tenantId: allocation.tenantId?._id || allocation.tenantId || null,
        tenantName: allocation.tenantName || allocation.tenantId?.tenantName || "",
        phone: allocation.phone || allocation.tenantId?.phone || "",
        houseId: allocation.houseId?._id || null,
        houseNumber: allocation.houseId?.houseNumber || "",
        doorNumber: allocation.houseId?.doorNumber || "",
        propertyName: allocation.houseId?.propertyName || "",
        city: allocation.houseId?.city || "",
        address: allocation.houseId?.address || "",
        ebNumber: allocation.houseId?.ebNumber || "",
        receiptNumber: payment?.receiptNumber || "",
        month: targetMonth,
        year: targetYear,
        monthLabel,
        rentAmount,
        paidAmount,
        dueAmount,
        taxRate,
        taxAmount,
        totalAmount,
        paymentMethod: payment?.paymentMethod || "",
        paymentDate: payment?.paymentDate || null,
        remarks: payment?.remarks || "",
        status: normalizedStatus,
        rawStatus: payment?.status || "Not Paid",
        allocationStatus: allocation.status,
        summaryText: `${monthLabel} — Paid ₹${paidAmount} / Rent ₹${rentAmount} (Due ₹${dueAmount})`,
      };
    });

    const totals = rows.reduce(
      (acc, row) => {
        acc.totalRent += row.rentAmount;
        acc.totalPaid += row.paidAmount;
        acc.totalDue += row.dueAmount;
        acc.totalTax += row.taxAmount;
        acc.totalAmount += row.totalAmount;
        if (row.status === "Paid") acc.paidCount += 1;
        else if (row.status === "Partial") acc.partialCount += 1;
        else acc.unpaidCount += 1;
        return acc;
      },
      {
        totalRent: 0,
        totalPaid: 0,
        totalDue: 0,
        totalTax: 0,
        totalAmount: 0,
        paidCount: 0,
        partialCount: 0,
        unpaidCount: 0,
      },
    );

    return res.status(200).json({
      success: true,
      month: targetMonth,
      year: targetYear,
      monthLabel: `${MONTH_LABELS[targetMonth - 1]} ${targetYear}`,
      taxRate,
      totals,
      data: rows,
    });
  } catch (error) {
    console.error("Get monthly rent summary error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch monthly rent summary",
    });
  }
};

export const receivePayment = async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Clerk user ID is missing",
      });
    }

    const {
      allocationId,
      rentPaymentId,
      amount,
      paymentMethod,
      paymentDate,
      remarks,
      month: bodyMonth,
      year: bodyYear,
    } = req.body;

    if (!allocationId || !paymentDate) {
      return res.status(400).json({
        success: false,
        message: "Allocation ID and payment date are required",
      });
    }

    const receivedAmount = Number(amount);

    if (!Number.isFinite(receivedAmount) || receivedAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Payment amount must be greater than zero",
      });
    }

    const validMethods = ["Cash", "UPI", "Bank Transfer", "Cheque"];

    if (!validMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    const date = new Date(paymentDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment date",
      });
    }

    // IMPORTANT: preserve the ownership check.
    const allocation = await Allocation.findOne({
      _id: allocationId,
      userId,
    });

    if (!allocation) {
      console.log("❌ Allocation ownership check failed:", {
        allocationId,
        clerkUserId: userId,
      });

      return res.status(404).json({
        success: false,
        message: "Allocation not found or access denied",
      });
    }

    // Resolve billing month/year: prefer explicit billing month/year (for past-month arrears)
    const parsedMonth = Number(bodyMonth);
    const parsedYear = Number(bodyYear);
    const month =
      Number.isInteger(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12
        ? parsedMonth
        : date.getMonth() + 1;
    const year =
      Number.isInteger(parsedYear) && parsedYear >= 2000 && parsedYear <= 2100
        ? parsedYear
        : date.getFullYear();

    let payment = null;
    if (rentPaymentId) {
      payment = await RentPayment.findOne({
        _id: rentPaymentId,
        allocationId: allocation._id,
      });
    }
    if (!payment) {
      payment = await RentPayment.findOne({
        allocationId: allocation._id,
        month,
        year,
      });
    }

    // Auto-create billing record when collecting missed past-month arrears
    if (!payment && allocation.tenantId) {
      payment = await RentPayment.create({
        tenantId: allocation.tenantId,
        allocationId: allocation._id,
        month,
        year,
        rentAmount: allocation.rentAmount,
        paidAmount: 0,
        dueAmount: allocation.rentAmount,
        status: "Pending",
      });
    }

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Rent payment record not found for the selected month.",
      });
    }

    // Prevent overpayment against the outstanding balance.
    if (receivedAmount > Number(payment.dueAmount)) {
      return res.status(400).json({
        success: false,
        message: `Payment exceeds the outstanding balance of ₹${payment.dueAmount}.`,
      });
    }

    // Update the payment record.
    payment.paidAmount = Number(payment.paidAmount || 0) + receivedAmount;

    payment.dueAmount = Math.max(
      0,
      Number(payment.rentAmount) - payment.paidAmount,
    );

    payment.paymentMethod = paymentMethod;
    payment.paymentDate = date;
    payment.remarks = remarks || "";

    payment.status =
      payment.dueAmount === 0
        ? "Paid"
        : payment.paidAmount > 0
          ? "Partial"
          : "Pending";

    await payment.save();

    // Record the payment history.
    const history = await PaymentHistory.create({
      tenantId: payment.tenantId,
      allocationId: allocation._id,
      houseId: allocation.houseId,
      rentPaymentId: payment._id,
      amount: receivedAmount,
      paymentMethod,
      paymentDate: date,
      remarks: remarks || "",
      month: payment.month,
      year: payment.year,
    });

    // Notification must use the authenticated owner's Clerk ID.
    try {
      await createNotification({
        userId,
        title: "Rent Payment Received",
        message: `${allocation.tenantName} paid ₹${receivedAmount} for ${MONTH_LABELS[payment.month - 1]} ${payment.year}`,
        type: "Payment",
        priority: "Low",
        tenantId: payment.tenantId,
        houseId: allocation.houseId,
      });
    } catch (notificationError) {
      console.error("Payment notification error:", notificationError.message);
    }

    return res.status(200).json({
      success: true,
      message: "Payment received successfully",
      data: payment,
      history,
    });
  } catch (error) {
    console.error("❌ Receive payment error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to receive payment",
    });
  }
};

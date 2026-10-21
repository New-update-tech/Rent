import Allocation from "../models/Allocation.js";
import RentPayment from "../models/RentPayment.js";
import PaymentHistory from "../models/PaymentHistory.js";
import { createNotification } from "../utils/createNotification.js";
import { getAuth } from "@clerk/express";

// Get Rent Payment Dashboard
export const getRentPayments = async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const allocations = await Allocation.find({
      userId,
      status: "Active",
      isDeleted: { $ne: true },
    })
      .populate("tenantId")
      .populate("houseId");

    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const result = [];

    for (const allocation of allocations) {
      if (!allocation.tenantId || !allocation.houseId) {
        console.warn(
          "Skipping allocation with missing tenant or house:",
          allocation._id.toString(),
        );
        continue;
      }

      let payment = await RentPayment.findOne({
        allocationId: allocation._id,
        month: currentMonth,
        year: currentYear,
      });

      if (!payment) {
        payment = await RentPayment.create({
          tenantId: allocation.tenantId._id,
          allocationId: allocation._id,
          month: currentMonth,
          year: currentYear,
          rentAmount: allocation.rentAmount,
          paidAmount: 0,
          dueAmount: allocation.rentAmount,
          status: "Pending",
        });
      }

      result.push({
        _id: payment._id,
        allocationId: allocation._id,
        tenantId: allocation.tenantId._id,
        tenantName: allocation.tenantName,
        phone: allocation.phone,
        houseNumber: allocation.houseId.houseNumber,
        city: allocation.houseId.city,
        rentAmount: payment.rentAmount,
        paidAmount: payment.paidAmount,
        dueAmount: payment.dueAmount,
        status: payment.status,
        paymentMethod: payment.paymentMethod || "",
        paymentDate: payment.paymentDate,
        month: currentMonth,
        year: currentYear,
      });
    }

    return res.json({
      success: true,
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
export const receivePayment = async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Clerk user ID is missing",
      });
    }

    const { allocationId, amount, paymentMethod, paymentDate, remarks } =
      req.body;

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

    // Find the rent record for the payment date's month.
    const month = date.getMonth() + 1;
    const year = date.getFullYear();

    const payment = await RentPayment.findOne({
      allocationId: allocation._id,
      month,
      year,
    });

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
    await createNotification({
      userId,
      title: "Rent Payment Received",
      message: `${allocation.tenantName} paid ₹${receivedAmount}`,
      type: "Payment",
      priority: "Low",
      tenantId: payment.tenantId,
      houseId: allocation.houseId,
    });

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

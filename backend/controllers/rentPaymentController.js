import Allocation from "../models/Allocation.js";
import RentPayment from "../models/RentPayment.js";
import PaymentHistory from "../models/PaymentHistory.js";
import { createNotification } from "../utils/createNotification.js";
import { getAuth } from "@clerk/express";

// Get Rent Payment Dashboard
export const getRentPayments = async (req, res) => {
  try {
    const allocations = await Allocation.find({
      status: "Active",
    })
      .populate("tenantId")
      .populate("houseId");

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const result = [];

    for (const allocation of allocations) {
      let payment = await RentPayment.findOne({
        allocationId: allocation._id,
        month: currentMonth,
        year: currentYear,
      });

      // If payment doesn't exist yet, create a virtual pending record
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
        _id: payment._id || allocation._id,

        allocationId: allocation._id,

        tenantId: allocation.tenantId?._id,
        tenantName: allocation.tenantName,
        phone: allocation.phone,

        houseNumber: allocation.houseId?.houseNumber,
        city: allocation.houseId?.city,

        rentAmount: allocation.rentAmount,

        paidAmount: payment.paidAmount,
        dueAmount: payment.dueAmount,

        status: payment.status,

        paymentMethod: payment.paymentMethod || "",

        paymentDate: payment.paymentDate,

        month: currentMonth,
        year: currentYear,
      });
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const receivePayment = async (req, res) => {
  try {
    const { userId } = getAuth(req);
    console.log("🔐 Clerk userId in receivePayment:", userId);
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Clerk user ID is missing",
      });
    }

    const { allocationId, amount, paymentMethod, paymentDate, remarks } =
      req.body;

    const allocation = await Allocation.findOne({
      _id: allocationId,
      userId,
    });

    if (!allocation) {
      return res.status(404).json({
        success: false,
        message: "Allocation not found or access denied",
      });
    }

    console.log("Allocation:", allocation);

    const payment = await RentPayment.findOne({
      allocationId,
      month: new Date(paymentDate).getMonth() + 1,
      year: new Date(paymentDate).getFullYear(),
    });

    console.log("Payment:", payment);

    // ... your existing update logic ...

    await payment.save();

    console.log("🔔 Payment notification debug:", {
      userId,
      allocationId: allocation._id,
      tenantId: payment.tenantId,
    });

    await createNotification({
      userId,
      title: "Rent Payment Received",
      message: `${allocation.tenantName} paid ₹${amount}`,
      type: "Payment",
      priority: "Low",
      tenantId: payment.tenantId,
      houseId: allocation.houseId,
    });
    console.log("🔔 userId before createNotification:", userId);

    console.log("Before PaymentHistory.create");

    const history = await PaymentHistory.create({
      tenantId: payment.tenantId,
      allocationId: payment.allocationId,
      houseId: allocation.houseId,
      rentPaymentId: payment._id,
      amount: Number(amount),
      paymentMethod,
      paymentDate,
      remarks,
      month: payment.month,
      year: payment.year,
    });

    console.log("✅ History Saved");
    console.log(history);

    res.status(200).json({
      success: true,
      message: "Payment received successfully",
      data: payment,
    });
  } catch (error) {
    console.log("❌ ERROR");
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

import PaymentHistory from "../models/PaymentHistory.js";
import { getAuth } from "@clerk/express";

export const getPaymentHistory = async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    const { month, year, paymentMethod, tenantId, houseId, search } = req.query;

    const filter = {};

    if (month) filter.month = Number(month);
    if (year) filter.year = Number(year);

    if (paymentMethod) {
      filter.paymentMethod = paymentMethod;
    }

    if (tenantId) {
      filter.tenantId = tenantId;
    }

    if (houseId) {
      filter.houseId = houseId;
    }

    let payments = await PaymentHistory.find(filter)
      .populate("tenantId")
      .populate("houseId")
      .populate("allocationId")
      .populate("rentPaymentId")
      .sort({ paymentDate: -1 });

    // Search by tenant name
    if (search) {
      payments = payments.filter((item) =>
        item.tenantId?.tenantName?.toLowerCase().includes(search.toLowerCase()),
      );
    }

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

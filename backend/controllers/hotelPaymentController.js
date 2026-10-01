import HotelBilling from "../models/HotelBilling.js";

export const updateHotelPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { paidAmount, paymentMethod } = req.body;

    // 1. Find bill
    const bill = await HotelBilling.findById(id);

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: "Bill not found",
      });
    }

    const amount = Number(paidAmount);

    if (Number.isNaN(amount) || amount < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount",
      });
    }

    // 2. Prevent overpayment
    if (amount > bill.totalAmount) {
      return res.status(400).json({
        success: false,
        message: "Payment cannot be greater than total amount",
      });
    }

    // 3. Automatically determine status
    let paymentStatus = "Pending";

    if (amount === bill.totalAmount) {
      paymentStatus = "Paid";
    } else if (amount > 0) {
      paymentStatus = "Partial";
    }

    // 4. Update payment
    bill.paidAmount = amount;
    bill.paymentStatus = paymentStatus;

    if (paymentMethod) {
      bill.paymentMethod = paymentMethod;
    }

    await bill.save();

    // 5. Return populated bill
    const updatedBill = await HotelBilling.findById(bill._id)
      .populate("guestId")
      .populate("roomId");

    return res.status(200).json({
      success: true,
      message: "Payment updated successfully",
      data: updatedBill,
    });
  } catch (error) {
    console.error("Hotel payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update payment",
      error: error.message,
    });
  }
};

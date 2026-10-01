import HotelBilling from "../models/HotelBilling.js";
import HotelGuest from "../models/HotelGuest.js";

export const getHotelBillings = async (req, res) => {
  try {
    const bills = await HotelBilling.find()
      .populate("guestId")
      .populate("roomId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: bills,
    });
  } catch (error) {
    console.error("Get hotel billing error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getHotelBillingById = async (req, res) => {
  try {
    const bill = await HotelBilling.findById(req.params.id)
      .populate("guestId")
      .populate("roomId");

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: "Bill not found",
      });
    }

    res.status(200).json({
      success: true,
      data: bill,
    });
  } catch (error) {
    console.error("Get hotel bill error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const createHotelBilling = async (req, res) => {
  try {
    const {
      guestId,
      extraCharges = 0,
      discount = 0,
      tax = 0,
      paymentMethod = "Cash",
      paymentStatus = "Pending",
      paidAmount = 0,
      notes,
    } = req.body;

    // 1. Validate guest ID
    if (!guestId) {
      return res.status(400).json({
        success: false,
        message: "Guest ID is required",
      });
    }

    // 2. Get guest with room information
    const guest = await HotelGuest.findById(guestId).populate("roomId");

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: "Guest not found",
      });
    }

    // 3. Guest must have checked out
    if (guest.status !== "Checked-Out") {
      return res.status(400).json({
        success: false,
        message: "Final billing can only be created after guest checkout",
      });
    }

    // 4. Actual checkout must exist
    if (!guest.actualCheckOutDate) {
      return res.status(400).json({
        success: false,
        message: "Actual checkout date is missing",
      });
    }

    // 5. Room must exist
    if (!guest.roomId) {
      return res.status(400).json({
        success: false,
        message: "Guest room information is missing",
      });
    }

    // 6. Prevent duplicate final bill
    const existingBill = await HotelBilling.findOne({
      guestId: guest._id,
    });

    if (existingBill) {
      return res.status(400).json({
        success: false,
        message: "A bill already exists for this guest stay",
      });
    }

    // 7. Calculate number of nights
    const checkInDate = new Date(guest.checkInDate);
    const checkOutDate = new Date(guest.actualCheckOutDate);

    const millisecondsPerNight = 1000 * 60 * 60 * 24;

    let numberOfNights = Math.ceil(
      (checkOutDate - checkInDate) / millisecondsPerNight,
    );

    // Minimum one night
    numberOfNights = Math.max(1, numberOfNights);

    // 8. Calculate room charge
    const pricePerNight = Number(guest.roomId.pricePerNight || 0);

    const roomCharge = numberOfNights * pricePerNight;

    // 9. Convert additional amounts safely
    const safeExtraCharges = Math.max(0, Number(extraCharges) || 0);
    const safeDiscount = Math.max(0, Number(discount) || 0);
    const safeTax = Math.max(0, Number(tax) || 0);
    const safePaidAmount = Math.max(0, Number(paidAmount) || 0);

    // 10. Calculate total
    const totalAmount = roomCharge + safeExtraCharges + safeTax - safeDiscount;

    // 11. Prevent invalid total
    if (totalAmount < 0) {
      return res.status(400).json({
        success: false,
        message: "Discount cannot be greater than the total charges",
      });
    }

    // 12. Prevent overpayment
    if (safePaidAmount > totalAmount) {
      return res.status(400).json({
        success: false,
        message: "Paid amount cannot be greater than total amount",
      });
    }

    // 13. Validate payment status
    if (paymentStatus === "Paid" && safePaidAmount !== totalAmount) {
      return res.status(400).json({
        success: false,
        message: "Paid status requires the full amount to be paid",
      });
    }

    if (paymentStatus === "Pending" && safePaidAmount > 0) {
      return res.status(400).json({
        success: false,
        message: "Pending bill cannot have a paid amount",
      });
    }

    // 14. Create bill using backend-calculated values
    const bill = await HotelBilling.create({
      guestId: guest._id,
      roomId: guest.roomId._id,

      checkInDate,
      checkOutDate,

      numberOfNights,
      roomCharge,

      extraCharges: safeExtraCharges,
      discount: safeDiscount,
      tax: safeTax,

      totalAmount,

      paymentMethod,
      paymentStatus,
      paidAmount: safePaidAmount,

      notes,
    });

    // 15. Return populated bill
    const populatedBill = await HotelBilling.findById(bill._id)
      .populate("guestId")
      .populate("roomId");

    res.status(201).json({
      success: true,
      message: "Hotel bill created successfully",
      data: populatedBill,
    });
  } catch (error) {
    console.error("Create hotel bill error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateHotelBilling = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      extraCharges = 0,
      discount = 0,
      tax = 0,
      paymentMethod = "Cash",
      paymentStatus = "Pending",
      paidAmount = 0,
      notes,
    } = req.body;

    // 1. Find existing bill
    const bill = await HotelBilling.findById(id);

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: "Bill not found",
      });
    }

    // 2. Find the guest
    const guest = await HotelGuest.findById(bill.guestId).populate("roomId");

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: "Guest not found",
      });
    }

    // 3. Billing should only exist after checkout
    if (guest.status !== "Checked-Out") {
      return res.status(400).json({
        success: false,
        message: "Bill can only be updated after guest checkout",
      });
    }

    if (!guest.checkInDate || !guest.actualCheckOutDate) {
      return res.status(400).json({
        success: false,
        message: "Guest check-in or actual checkout date is missing",
      });
    }

    if (!guest.roomId) {
      return res.status(400).json({
        success: false,
        message: "Guest room information is missing",
      });
    }

    // 4. Recalculate stay information
    const checkInDate = new Date(guest.checkInDate);
    const checkOutDate = new Date(guest.actualCheckOutDate);

    const millisecondsPerNight = 1000 * 60 * 60 * 24;

    let numberOfNights = Math.ceil(
      (checkOutDate - checkInDate) / millisecondsPerNight,
    );

    numberOfNights = Math.max(1, numberOfNights);

    // 5. Recalculate room charge from database room price
    const pricePerNight = Number(guest.roomId.pricePerNight || 0);

    const roomCharge = numberOfNights * pricePerNight;

    // 6. Sanitize editable amounts
    const safeExtraCharges = Math.max(0, Number(extraCharges) || 0);
    const safeDiscount = Math.max(0, Number(discount) || 0);
    const safeTax = Math.max(0, Number(tax) || 0);
    const safePaidAmount = Math.max(0, Number(paidAmount) || 0);

    // 7. Calculate official total
    const totalAmount = roomCharge + safeExtraCharges + safeTax - safeDiscount;

    if (totalAmount < 0) {
      return res.status(400).json({
        success: false,
        message: "Discount cannot be greater than the total charges",
      });
    }

    // 8. Payment validation
    if (safePaidAmount > totalAmount) {
      return res.status(400).json({
        success: false,
        message: "Paid amount cannot be greater than total amount",
      });
    }

    if (paymentStatus === "Pending" && safePaidAmount > 0) {
      return res.status(400).json({
        success: false,
        message: "Pending bill cannot have a paid amount",
      });
    }

    if (
      paymentStatus === "Partial" &&
      (safePaidAmount <= 0 || safePaidAmount >= totalAmount)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Partial payment must be greater than 0 and less than the total amount",
      });
    }

    if (paymentStatus === "Paid" && safePaidAmount !== totalAmount) {
      return res.status(400).json({
        success: false,
        message: "Paid status requires the full amount to be paid",
      });
    }

    // 9. Update ONLY allowed fields
    bill.checkInDate = checkInDate;
    bill.checkOutDate = checkOutDate;
    bill.numberOfNights = numberOfNights;
    bill.roomCharge = roomCharge;

    bill.extraCharges = safeExtraCharges;
    bill.discount = safeDiscount;
    bill.tax = safeTax;

    bill.totalAmount = totalAmount;

    bill.paymentMethod = paymentMethod;
    bill.paymentStatus = paymentStatus;
    bill.paidAmount = safePaidAmount;
    bill.notes = notes;

    await bill.save();

    // 10. Return populated bill
    const updatedBill = await HotelBilling.findById(bill._id)
      .populate("guestId")
      .populate("roomId");

    return res.status(200).json({
      success: true,
      message: "Hotel bill updated successfully",
      data: updatedBill,
    });
  } catch (error) {
    console.error("Update hotel billing error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update hotel bill",
      error: error.message,
    });
  }
};

export const deleteHotelBilling = async (req, res) => {
  try {
    const bill = await HotelBilling.findByIdAndDelete(req.params.id);

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: "Bill not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Hotel bill deleted successfully",
    });
  } catch (error) {
    console.error("Delete hotel bill error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

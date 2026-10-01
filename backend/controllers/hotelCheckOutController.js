import HotelGuest from "../models/HotelGuest.js";
import HotelRoom from "../models/HotelRoom.js";

export const checkOutGuest = async (req, res) => {
  try {
    const { guestId } = req.params;

    if (!guestId) {
      return res.status(400).json({
        success: false,
        message: "Guest ID is required",
      });
    }

    const guest = await HotelGuest.findById(guestId);

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: "Guest not found",
      });
    }

    // Guest must currently be checked in
    if (guest.status !== "Checked-In") {
      return res.status(400).json({
        success: false,
        message: `Guest cannot be checked out because current status is ${guest.status}`,
      });
    }

    const room = await HotelRoom.findById(guest.roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Guest room not found",
      });
    }

    // Room should be occupied
    if (room.status !== "Occupied") {
      return res.status(400).json({
        success: false,
        message: `Room ${room.roomNumber} is currently ${room.status}`,
      });
    }

    // Update guest
    guest.status = "Checked-Out";
    guest.actualCheckOutDate = new Date();

    await guest.save();

    // Send room to housekeeping
    room.status = "Cleaning";

    await room.save();

    return res.status(200).json({
      success: true,
      message: "Guest checked out successfully",
      data: {
        guest,
        room,
      },
    });
  } catch (error) {
    console.error("Check-out error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to check out guest",
      error: error.message,
    });
  }
};

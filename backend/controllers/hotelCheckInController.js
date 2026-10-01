import HotelGuest from "../models/HotelGuest.js";
import HotelRoom from "../models/HotelRoom.js";

export const checkInGuest = async (req, res) => {
  try {
    const { guestId } = req.body;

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

    // Prevent checking in twice
    if (guest.status !== "Reserved") {
      return res.status(400).json({
        success: false,
        message: `Guest cannot be checked in because current status is ${guest.status}`,
      });
    }

    const room = await HotelRoom.findById(guest.roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Prevent double booking
    if (room.status !== "Available") {
      return res.status(400).json({
        success: false,
        message: `Room ${room.roomNumber} is currently ${room.status}`,
      });
    }

    // Update guest
    guest.status = "Checked-In";
    guest.checkInDate = new Date();

    await guest.save();

    // Update room
    room.status = "Occupied";

    await room.save();

    return res.status(200).json({
      success: true,
      message: "Guest checked in successfully",
      data: {
        guest,
        room,
      },
    });
  } catch (error) {
    console.error("Check-in error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to check in guest",
      error: error.message,
    });
  }
};

import HotelRoom from "../models/HotelRoom.js";
import HotelGuest from "../models/HotelGuest.js";
import HotelBilling from "../models/HotelBilling.js";
import HotelHousekeeping from "../models/HotelHousekeeping.js";

export const getHotelDashboard = async (req, res) => {
  try {
    // -----------------------------
    // ROOM COUNTS
    // -----------------------------
    const totalRooms = await HotelRoom.countDocuments();

    const availableRooms = await HotelRoom.countDocuments({
      status: "Available",
    });

    const occupiedRooms = await HotelRoom.countDocuments({
      status: "Occupied",
    });

    const cleaningRooms = await HotelRoom.countDocuments({
      status: "Cleaning",
    });

    const maintenanceRooms = await HotelRoom.countDocuments({
      status: "Maintenance",
    });

    // -----------------------------
    // TODAY'S DATE
    // -----------------------------
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // -----------------------------
    // TODAY'S CHECK-INS
    // -----------------------------
    const todayCheckIns = await HotelGuest.countDocuments({
      checkInDate: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      status: "Checked-In",
    });

    // -----------------------------
    // TODAY'S CHECK-OUTS
    // -----------------------------
    const todayCheckOuts = await HotelGuest.countDocuments({
      actualCheckOutDate: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      status: "Checked-Out",
    });

    const recentGuests = await HotelGuest.find({
      $or: [
        {
          checkInDate: {
            $gte: startOfDay,
            $lte: endOfDay,
          },
        },
        {
          actualCheckOutDate: {
            $gte: startOfDay,
            $lte: endOfDay,
          },
        },
      ],
    })
      .populate("roomId", "roomNumber roomType")
      .sort({ updatedAt: -1 })
      .limit(10);
    // -----------------------------
    // REVENUE
    // -----------------------------
    const revenueResult = await HotelBilling.aggregate([
      {
        $match: {
          paymentStatus: "Paid",
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: "$paidAmount",
          },
        },
      },
    ]);

    const totalRevenue =
      revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // -----------------------------
    // HOUSEKEEPING
    // -----------------------------
    const pendingHousekeeping = await HotelHousekeeping.countDocuments({
      status: "Pending",
    });

    const inProgressHousekeeping = await HotelHousekeeping.countDocuments({
      status: "In Progress",
    });

    const completedHousekeeping = await HotelHousekeeping.countDocuments({
      status: "Completed",
    });

    // -----------------------------
    // RESPONSE
    // -----------------------------
    res.status(200).json({
      success: true,
      data: {
        rooms: {
          total: totalRooms,
          available: availableRooms,
          occupied: occupiedRooms,
          cleaning: cleaningRooms,
          maintenance: maintenanceRooms,
        },

        today: {
          checkIns: todayCheckIns,
          checkOuts: todayCheckOuts,
        },

        revenue: {
          total: totalRevenue,
        },

        housekeeping: {
          pending: pendingHousekeeping,
          inProgress: inProgressHousekeeping,
          completed: completedHousekeeping,
        },
      },
    });
  } catch (error) {
    console.error("Hotel dashboard error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

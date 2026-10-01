import HotelGuest from "../models/HotelGuest.js";

export const getHotelGuests = async (req, res) => {
  try {
    const guests = await HotelGuest.find()
      .populate("roomId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: guests,
    });
  } catch (error) {
    console.error("Get hotel guests error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getHotelGuestById = async (req, res) => {
  try {
    const guest = await HotelGuest.findById(req.params.id).populate("roomId");

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: "Guest not found",
      });
    }

    res.status(200).json({
      success: true,
      data: guest,
    });
  } catch (error) {
    console.error("Get hotel guest error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const createHotelGuest = async (req, res) => {
  try {
    const guest = await HotelGuest.create(req.body);

    const populatedGuest = await HotelGuest.findById(guest._id).populate(
      "roomId",
    );

    res.status(201).json({
      success: true,
      message: "Guest added successfully",
      data: populatedGuest,
    });
  } catch (error) {
    console.error("Create hotel guest error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateHotelGuest = async (req, res) => {
  try {
    const guest = await HotelGuest.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("roomId");

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: "Guest not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Guest updated successfully",
      data: guest,
    });
  } catch (error) {
    console.error("Update hotel guest error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteHotelGuest = async (req, res) => {
  try {
    const guest = await HotelGuest.findByIdAndDelete(req.params.id);

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: "Guest not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Guest deleted successfully",
    });
  } catch (error) {
    console.error("Delete hotel guest error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

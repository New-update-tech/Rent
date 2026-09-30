import HotelRoom from "../models/HotelRoom.js";

// GET all rooms
export const getHotelRooms = async (req, res) => {
  try {
    const rooms = await HotelRoom.find().sort({ roomNumber: 1 });

    res.status(200).json({
      success: true,
      data: rooms,
    });
  } catch (error) {
    console.error("Get hotel rooms error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET single room
export const getHotelRoomById = async (req, res) => {
  try {
    const room = await HotelRoom.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    console.error("Get hotel room error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE room
export const createHotelRoom = async (req, res) => {
  try {
    const room = await HotelRoom.create(req.body);

    res.status(201).json({
      success: true,
      message: "Room created successfully",
      data: room,
    });
  } catch (error) {
    console.error("Create hotel room error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE room
export const updateHotelRoom = async (req, res) => {
  try {
    const room = await HotelRoom.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Room updated successfully",
      data: room,
    });
  } catch (error) {
    console.error("Update hotel room error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE room
export const deleteHotelRoom = async (req, res) => {
  try {
    const room = await HotelRoom.findByIdAndDelete(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Room deleted successfully",
    });
  } catch (error) {
    console.error("Delete hotel room error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

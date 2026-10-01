import HotelHousekeeping from "../models/HotelHousekeeping.js";
import HotelRoom from "../models/HotelRoom.js";
import { HOTEL_ROOM_STATUS } from "../utils/hotelRoomStatus.js";

export const getHousekeepingTasks = async (req, res) => {
  try {
    const tasks = await HotelHousekeeping.find()
      .populate("roomId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    console.error("Get housekeeping tasks error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getHousekeepingTaskById = async (req, res) => {
  try {
    const task = await HotelHousekeeping.findById(req.params.id).populate(
      "roomId",
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Housekeeping task not found",
      });
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    console.error("Get housekeeping task error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const createHousekeepingTask = async (req, res) => {
  try {
    const task = await HotelHousekeeping.create(req.body);

    // When housekeeping starts, mark room as Cleaning
    if (task.roomId) {
      await HotelRoom.findByIdAndUpdate(task.roomId, {
        status: "Cleaning",
      });
    }

    const populatedTask = await HotelHousekeeping.findById(task._id).populate(
      "roomId",
    );

    res.status(201).json({
      success: true,
      message: "Housekeeping task created successfully",
      data: populatedTask,
    });
  } catch (error) {
    console.error("Create housekeeping task error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateHousekeepingTask = async (req, res) => {
  try {
    const task = await HotelHousekeeping.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    ).populate("roomId");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Housekeeping task not found",
      });
    }
    if (room.status !== HOTEL_ROOM_STATUS.AVAILABLE) {
      return res.status(400).json({
        success: false,
        message: `Room is currently ${room.status}`,
      });
    }
    // When cleaning is completed,
    // make room available
    if (task.status === "Completed" && task.roomId?._id) {
      await HotelRoom.findByIdAndUpdate(task.roomId._id, {
        status: "Available",
      });
    }

    res.status(200).json({
      success: true,
      message: "Housekeeping task updated successfully",
      data: task,
    });
  } catch (error) {
    console.error("Update housekeeping task error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteHousekeepingTask = async (req, res) => {
  try {
    const task = await HotelHousekeeping.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Housekeeping task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Housekeeping task deleted successfully",
    });
  } catch (error) {
    console.error("Delete housekeeping task error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

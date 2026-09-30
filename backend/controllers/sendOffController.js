import SendOff from "../models/SendOff.js";

export const createSendOff = async (req, res) => {
  try {
    const sendoff = await SendOff.create(req.body);

    res.status(201).json({
      success: true,
      data: sendoff,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllSendOffs = async (req, res) => {
  try {
    const sendoffs = await SendOff.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      data: sendoffs,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteSendOff = async (req, res) => {
  try {
    await SendOff.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Deleted successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

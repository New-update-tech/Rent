import House from "../models/House.js";
import { getAuth } from "@clerk/express";

// ===============================
// ADD HOUSE
// ===============================

export const addHouse = async (req, res) => {
  try {
    const { userId } = req.auth();
    console.log("HOUSE CONTROLLER VERSION: optional-fields-v2");
    console.log("HOUSE REQUEST BODY:", req.body);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    const {
      propertyName,
      houseNumber,
      doorNumber,
      propertyRemarks,
      roomType,
      propertyType,
      suitableFor,
      address,
      landmark,
      city,
      district,
      state,
      pincode,
      ebNumber,
      propertyTaxNumber,
      rentAmount,
      rentType,
      vacateIntimate,
      advance,
      direction,
      floor,
      maintenance,
      amenities,
    } = req.body;

    // Only the five starred form fields are mandatory.
    const requiredFields = {
      propertyName,
      houseNumber,
      doorNumber,
      roomType,
      suitableFor,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(
        ([, value]) =>
          value === undefined || value === null || String(value).trim() === "",
      )
      .map(([field]) => field);

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all mandatory fields.",
        missingFields,
      });
    }

    const newHouse = new House({
      userId,
      propertyName,
      houseNumber,
      doorNumber,
      propertyRemarks,
      roomType,
      propertyType,
      suitableFor,
      address,
      landmark,
      city,
      district,
      state,
      pincode,
      ebNumber,
      propertyTaxNumber,
      rentAmount,
      rentType,
      vacateIntimate,
      advance,
      direction,
      floor,
      maintenance,
      amenities,
    });

    await newHouse.save();

    return res.status(201).json({
      success: true,
      message: "House created successfully",
      data: newHouse,
    });
  } catch (error) {
    console.error("Error adding house:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create house.",
    });
  }
};

// ===============================
// GET ALL HOUSES FOR LOGGED-IN USER
// ===============================
export const getAllHouses = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    const houses = await House.find({ userId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      data: houses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// GET SINGLE HOUSE
// ===============================
export const getHouseById = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    const house = await House.findOne({
      _id: req.params.id,
      userId,
    });

    if (!house) {
      return res.status(404).json({
        success: false,
        message: "House not found",
      });
    }

    res.status(200).json({
      success: true,
      data: house,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// UPDATE HOUSE
// ===============================

export const updateHouse = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    const allowedFields = [
      "propertyName",
      "houseNumber",
      "doorNumber",
      "propertyRemarks",
      "roomType",
      "propertyType",
      "suitableFor",
      "address",
      "landmark",
      "city",
      "district",
      "state",
      "pincode",
      "ebNumber",
      "propertyTaxNumber",
      "rentAmount",
      "rentType",
      "vacateIntimate",
      "advance",
      "direction",
      "floor",
      "maintenance",
      "amenities",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updatedHouse = await House.findOneAndUpdate(
      { _id: id, userId },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedHouse) {
      return res.status(404).json({
        success: false,
        message: "House not found or access denied.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "House updated successfully",
      data: updatedHouse,
    });
  } catch (error) {
    console.error("UPDATE HOUSE ERROR:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update house.",
    });
  }
};

// ===============================
// DELETE HOUSE
// ===============================

export const deleteHouse = async (req, res) => {
  try {
    console.log("🗑️ DELETE HOUSE CONTROLLER RUNNING");

    // Get the authenticated Clerk user
    const auth = req.auth();
    const userId = auth?.userId;

    console.log("DELETE HOUSE AUTH DEBUG:", {
      userId: userId ?? null,
      hasAuthorization: Boolean(req.headers.authorization),
    });

    // Do not allow unauthenticated deletion
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in again.",
      });
    }

    // Delete only a house owned by this authenticated user
    const deletedHouse = await House.findOneAndDelete({
      _id: req.params.id,
      userId,
    });

    if (!deletedHouse) {
      return res.status(404).json({
        success: false,
        message: "House not found or access denied.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "House deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE HOUSE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete house.",
    });
  }
};

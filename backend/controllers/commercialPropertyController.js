import CommercialProperty from "../models/CommercialProperty.js";

// ===============================
// Add Commercial Property
// ===============================
// ===============================
// Add Commercial Property
// ===============================
export const addCommercialProperty = async (req, res) => {
  try {
    const data = { ...req.body };

    if (data.amenities) {
      data.amenities = JSON.parse(data.amenities);
    }

    // ================= Cover Image =================
    if (req.files?.coverImage) {
      data.coverImage = `/uploads/${req.files.coverImage[0].filename}`;
    }

    // ================= Gallery Images =================
    if (req.files?.galleryImages) {
      data.galleryImages = req.files.galleryImages.map(
        (file) => `/uploads/${file.filename}`,
      );
    }

    // ================= Documents =================
    if (req.files?.ownershipDocument) {
      data.ownershipDocument = `/uploads/${req.files.ownershipDocument[0].filename}`;
    }

    if (req.files?.floorPlan) {
      data.floorPlan = `/uploads/${req.files.floorPlan[0].filename}`;
    }

    if (req.files?.approvalDocument) {
      data.approvalDocument = `/uploads/${req.files.approvalDocument[0].filename}`;
    }

    // ================= Save Property =================
    const property = new CommercialProperty(data);

    await property.save();

    res.status(201).json({
      success: true,
      message: "Commercial property added successfully.",
      property,
    });
  } catch (error) {
    console.error("Add Property Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// Get All Properties
// ===============================
export const getCommercialProperties = async (req, res) => {
  try {
    const { search, propertyType, status, page = 1, limit = 10 } = req.query;

    let filter = {};

    // Search by Property Name
    if (search) {
      filter.propertyName = {
        $regex: search,
        $options: "i",
      };
    }

    // Filter by Property Type
    if (propertyType) {
      filter.propertyType = propertyType;
    }

    // Filter by Status
    if (status) {
      filter.status = status;
    }

    const total = await CommercialProperty.countDocuments(filter);

    const properties = await CommercialProperty.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      total,
      currentPage: Number(page),
      totalPages: Math.ceil(total / limit),
      properties,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// Get Single Property
// ===============================
export const getCommercialProperty = async (req, res) => {
  try {
    const property = await CommercialProperty.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    res.status(200).json({
      success: true,
      property,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// Update Property
// ===============================
export const updateCommercialProperty = async (req, res) => {
  try {
    const property = await CommercialProperty.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Property updated successfully.",
      property,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// Delete Property
// ===============================
export const deleteCommercialProperty = async (req, res) => {
  try {
    const property = await CommercialProperty.findByIdAndDelete(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Property deleted successfully.",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

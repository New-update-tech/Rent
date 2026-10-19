import Notification from "../models/Notification.js";

export const createNotification = async ({
  userId,
  title,
  message,
  type = "System",
  priority = "Medium",
  tenantId = null,
  houseId = null,
}) => {
  try {
    if (!userId) {
      throw new Error("Cannot create notification: userId is missing");
    }

    const notification = await Notification.create({
      userId,
      title,
      message,
      type,
      priority,
      tenantId,
      houseId,
      read: false,
    });

    console.log("✅ Notification Created:", notification._id);

    return notification;
  } catch (error) {
    console.error("❌ Notification Error:", error.message);
    throw error;
  }
};

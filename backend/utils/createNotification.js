import Notification from "../models/Notification.js";

export const createNotification = async ({
  title,
  message,
  type = "System",
  priority = "Medium",
  tenantId = null,
  houseId = null,
}) => {
  try {
    const notification = await Notification.create({
      title,
      message,
      type,
      priority,
      tenantId,
      houseId,
    });

    console.log("✅ Notification Created");
    return notification;
  } catch (error) {
    console.error("❌ Notification Error:", error);
    throw error;
  }
};

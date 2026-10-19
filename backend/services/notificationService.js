import Notification from "../models/Notification.js";

export const createNotification = async ({
  userId,
  title,
  message,
  type = "info",
  priority = "Medium",
  tenantId = null,
  houseId = null,
}) => {
  console.log("🔔 NOTIFICATION DEBUG:", {
    userId,
    title,
    tenantId,
    houseId,
  });
  if (!userId) {
    throw new Error("Cannot create notification without userId");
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

  console.log("✅ Notification created:", notification._id);

  return notification;
};

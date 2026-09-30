import Notification from "../models/Notification.js";

export const {
  createNotification,
} = async ({ userId, title, message, type = "info" }) => {
  try {
    console.log("🔔 Creating notification:", { title, message, type });

    const notification = new Notification({
      userId,
      title,
      message,
      type,
      read: false,
    });

    await notification.save();

    console.log("✅ Notification saved:", notification);

    return notification;
  } catch (error) {
    console.log("❌ Notification Error:", error.message);
  }
};

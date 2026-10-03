import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaBell } from "react-icons/fa";

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/notifications",
      );

      setNotifications(res.data.notifications);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const unreadCount = notifications?.filter((n) => !n.read).length || 0;

  const markAsRead = async (id) => {
    try {
      await axios.put(
        `https://rentapp-api-vxdq.onrender.com/api/notifications/${id}/read`,
      );

      // Update UI instantly
      setNotifications((prev) =>
        prev.map((notification) =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification,
        ),
      );
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="relative">
      {/* Bell */}
      <button onClick={() => setOpen(!open)} className="relative">
        <FaBell size={22} />

        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full px-2 text-xs">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-3 w-96 bg-white rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
          <div className="p-4 border-b font-semibold">Notifications</div>

          {notifications.length === 0 ? (
            <div className="p-5 text-center text-gray-500">
              No Notifications
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item._id}
                onClick={() => markAsRead(item._id)}
                className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition ${
                  !item.isRead ? "bg-blue-50" : "bg-white"
                }`}
              >
                <h3 className="font-semibold">{item.title}</h3>

                <p className="text-sm text-gray-600">{item.message}</p>

                <small className="text-gray-400">
                  {new Date(item.createdAt).toLocaleString()}
                </small>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;

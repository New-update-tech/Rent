import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BedDouble,
  CheckCircle,
  Users,
  Sparkles,
  Wrench,
  CalendarCheck,
  LogOut,
  CreditCard,
  Clock,
} from "lucide-react";
import useApi from "../../hook/useApi";

const HotelDashboard = () => {
  const api = useApi();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const response = await api.get("/api/hotel/dashboard");

      setDashboard(response.data.data);
    } catch (error) {
      console.error("Hotel dashboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();

    const interval = setInterval(() => {
      fetchDashboard();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="bg-white rounded-xl shadow-sm p-6 text-center">
          Loading hotel dashboard...
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="p-6">
        <div className="bg-white rounded-xl shadow-sm p-6 text-center text-red-500">
          Unable to load hotel dashboard.
        </div>
      </div>
    );
  }

  const { rooms, today, revenue, housekeeping } = dashboard;

  const roomCards = [
    {
      title: "Total Rooms",
      value: rooms.total,
      icon: BedDouble,
      bg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Available",
      value: rooms.available,
      icon: CheckCircle,
      bg: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      title: "Occupied",
      value: rooms.occupied,
      icon: Users,
      bg: "bg-red-50",
      iconColor: "text-red-600",
    },
    {
      title: "Cleaning",
      value: rooms.cleaning,
      icon: Sparkles,
      bg: "bg-yellow-50",
      iconColor: "text-yellow-600",
    },
    {
      title: "Maintenance",
      value: rooms.maintenance,
      icon: Wrench,
      bg: "bg-orange-50",
      iconColor: "text-orange-600",
    },
  ];

  const occupancyPercentage =
    rooms.total > 0 ? Math.round((rooms.occupied / rooms.total) * 100) : 0;

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Hotel Overview</h1>

        <p className="text-sm text-gray-500 mt-1">
          Manage your hotel rooms, guests, bookings and operations.
        </p>
      </div>

      {/* Room Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {roomCards.map((card) => {
          const Icon = card.icon;

          return (
            <div key={card.title} className="bg-white rounded-xl shadow-sm p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>

                  <h2 className="text-2xl font-bold text-gray-900 mt-2">
                    {card.value}
                  </h2>
                </div>

                <div className={`p-3 rounded-xl ${card.bg}`}>
                  <Icon size={24} className={card.iconColor} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Today's Activity */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Check-In */}
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-50 rounded-xl">
              <CalendarCheck size={24} className="text-green-600" />
            </div>

            <div>
              <p className="text-sm text-gray-500">Today's Check-Ins</p>

              <h2 className="text-2xl font-bold text-gray-900">
                {today.checkIns}
              </h2>
            </div>
          </div>
        </div>

        {/* Check-Out */}
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-50 rounded-xl">
              <LogOut size={24} className="text-orange-600" />
            </div>

            <div>
              <p className="text-sm text-gray-500">Today's Check-Outs</p>

              <h2 className="text-2xl font-bold text-gray-900">
                {today.checkOuts}
              </h2>
            </div>
          </div>
        </div>

        {/* Revenue */}
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-50 rounded-xl">
              <CreditCard size={24} className="text-blue-600" />
            </div>

            <div>
              <p className="text-sm text-gray-500">Total Revenue</p>

              <h2 className="text-2xl font-bold text-gray-900">
                ₹{Number(revenue.total || 0).toLocaleString("en-IN")}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Occupancy */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Room Occupancy
              </h2>

              <p className="text-sm text-gray-500">Current occupied rooms</p>
            </div>

            <span className="text-xl font-bold text-[#4F46A5]">
              {occupancyPercentage}%
            </span>
          </div>

          <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#4F46A5] rounded-full transition-all duration-500"
              style={{
                width: `${occupancyPercentage}%`,
              }}
            />
          </div>

          <div className="flex justify-between text-sm text-gray-500 mt-3">
            <span>{rooms.occupied} Occupied</span>

            <span>{rooms.available} Available</span>
          </div>
        </div>

        {/* Housekeeping */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-3 bg-purple-50 rounded-xl">
              <Sparkles size={24} className="text-purple-600" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Housekeeping
              </h2>

              <p className="text-sm text-gray-500">Current cleaning status</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="text-center bg-yellow-50 rounded-xl p-4">
              <p className="text-xl font-bold text-yellow-700">
                {housekeeping.pending}
              </p>

              <p className="text-xs text-gray-600 mt-1">Pending</p>
            </div>

            <div className="text-center bg-blue-50 rounded-xl p-4">
              <p className="text-xl font-bold text-blue-700">
                {housekeeping.inProgress}
              </p>

              <p className="text-xs text-gray-600 mt-1">In Progress</p>
            </div>

            <div className="text-center bg-green-50 rounded-xl p-4">
              <p className="text-xl font-bold text-green-700">
                {housekeeping.completed}
              </p>

              <p className="text-xs text-gray-600 mt-1">Completed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Room Summary */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <Clock size={22} className="text-[#4F46A5]" />

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Room Status Summary
            </h2>

            <p className="text-sm text-gray-500">
              Current status of hotel rooms
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="border rounded-xl p-4">
            <p className="text-sm text-gray-500">Available</p>

            <p className="text-xl font-bold text-green-600 mt-1">
              {rooms.available}
            </p>
          </div>

          <div className="border rounded-xl p-4">
            <p className="text-sm text-gray-500">Occupied</p>

            <p className="text-xl font-bold text-red-600 mt-1">
              {rooms.occupied}
            </p>
          </div>

          <div className="border rounded-xl p-4">
            <p className="text-sm text-gray-500">Cleaning</p>

            <p className="text-xl font-bold text-yellow-600 mt-1">
              {rooms.cleaning}
            </p>
          </div>

          <div className="border rounded-xl p-4">
            <p className="text-sm text-gray-500">Maintenance</p>

            <p className="text-xl font-bold text-orange-600 mt-1">
              {rooms.maintenance}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelDashboard;

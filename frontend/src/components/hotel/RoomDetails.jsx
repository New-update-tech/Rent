import React, { useEffect, useState } from "react";
import axios from "axios";
import { Plus, Pencil, Trash2, BedDouble } from "lucide-react";

const RoomDetails = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState(null);

  const [formData, setFormData] = useState({
    roomNumber: "",
    roomType: "Single",
    floor: "",
    pricePerNight: "",
    capacity: 2,
    bedType: "Single Bed",
    amenities: [],
    description: "",
  });

  const fetchRooms = async () => {
    try {
      const response = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/hotel/rooms",
      );

      setRooms(response.data.data || []);
    } catch (error) {
      console.error("Error fetching hotel rooms:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const totalRooms = rooms.length;

  const availableRooms = rooms.filter(
    (room) => room.status === "Available",
  ).length;

  const occupiedRooms = rooms.filter(
    (room) => room.status === "Occupied",
  ).length;

  const cleaningRooms = rooms.filter(
    (room) => room.status === "Cleaning",
  ).length;

  const handleAddRoom = () => {
    setEditingRoomId(null);

    setFormData({
      roomNumber: "",
      roomType: "Single",
      floor: "",
      pricePerNight: "",
      capacity: 2,
      bedType: "Single Bed",
      amenities: [],
      description: "",
    });

    setShowAddModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAmenityChange = (amenity) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((item) => item !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleEdit = (room) => {
    setFormData({
      roomNumber: room.roomNumber || "",
      roomType: room.roomType || "Single",
      floor: room.floor || "",
      pricePerNight: room.pricePerNight || "",
      capacity: room.capacity || 2,
      bedType: room.bedType || "Single Bed",
      amenities: room.amenities || [],
      description: room.description || "",
    });

    setEditingRoomId(room._id);
    setShowAddModal(true);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this room?",
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `https://rentapp-api-vxdq.onrender.com/api/hotel/rooms/${id}`,
      );

      alert("Room deleted successfully!");

      fetchRooms();
    } catch (error) {
      console.error("Error deleting room:", error);

      alert(error.response?.data?.message || "Failed to delete room");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(
        `https://rentapp-api-vxdq.onrender.com/api/hotel/rooms/${id}`,
        {
          status,
        },
      );

      fetchRooms();
    } catch (error) {
      console.error("Error updating room status:", error);

      alert(error.response?.data?.message || "Failed to update room status");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const roomData = {
        ...formData,
        floor: Number(formData.floor),
        pricePerNight: Number(formData.pricePerNight),
        capacity: Number(formData.capacity),
      };

      if (editingRoomId) {
        // UPDATE
        await axios.put(
          `https://rentapp-api-vxdq.onrender.com/api/hotel/rooms/${editingRoomId}`,
          roomData,
        );

        alert("Room updated successfully!");
      } else {
        // CREATE
        await axios.post(
          "https://rentapp-api-vxdq.onrender.com/api/hotel/rooms",
          roomData,
        );

        alert("Room added successfully!");
      }

      setShowAddModal(false);
      setEditingRoomId(null);

      fetchRooms();
    } catch (error) {
      console.error("Error saving room:", error);

      alert(error.response?.data?.message || "Failed to save room");
    }
  };
  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Room Details</h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage hotel rooms and room availability
          </p>
        </div>

        <button
          onClick={handleAddRoom}
          className="flex items-center justify-center gap-2 bg-[#FF6B00] hover:bg-[#e85f00] text-white px-5 py-2.5 rounded-lg font-medium transition"
        >
          <Plus size={19} />
          Add Room
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-gray-500">Total Rooms</p>
          <h2 className="text-2xl font-semibold text-gray-800 mt-1">
            {totalRooms}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-gray-500">Available</p>
          <h2 className="text-2xl font-semibold text-green-600 mt-1">
            {availableRooms}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-gray-500">Occupied</p>
          <h2 className="text-2xl font-semibold text-orange-500 mt-1">
            {occupiedRooms}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-gray-500">Cleaning</p>
          <h2 className="text-2xl font-semibold text-blue-500 mt-1">
            {cleaningRooms}
          </h2>
        </div>
      </div>

      {/* Room Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b flex items-center gap-2">
          <BedDouble size={21} className="text-[#4F46A5]" />

          <h2 className="font-semibold text-gray-800">Hotel Rooms</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading rooms...</div>
        ) : rooms.length === 0 ? (
          <div className="p-10 text-center">
            <BedDouble size={45} className="mx-auto text-gray-300 mb-3" />

            <p className="text-gray-500">No rooms added yet.</p>

            <button
              onClick={handleAddRoom}
              className="mt-4 text-[#4F46A5] font-medium hover:underline"
            >
              + Add your first room
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-225">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-4 text-left text-sm font-semibold text-gray-600">
                    Room
                  </th>

                  <th className="p-4 text-left text-sm font-semibold text-gray-600">
                    Type
                  </th>

                  <th className="p-4 text-left text-sm font-semibold text-gray-600">
                    Floor
                  </th>

                  <th className="p-4 text-left text-sm font-semibold text-gray-600">
                    Price / Night
                  </th>

                  <th className="p-4 text-left text-sm font-semibold text-gray-600">
                    Capacity
                  </th>

                  <th className="p-4 text-left text-sm font-semibold text-gray-600">
                    Status
                  </th>

                  <th className="p-4 text-left text-sm font-semibold text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {rooms.map((room) => (
                  <tr key={room._id} className="border-t hover:bg-gray-50">
                    <td className="p-4 font-medium text-gray-800">
                      {room.roomNumber}
                    </td>

                    <td className="p-4 text-gray-600">{room.roomType}</td>

                    <td className="p-4 text-gray-600">{room.floor}</td>

                    <td className="p-4 text-gray-600">₹{room.pricePerNight}</td>

                    <td className="p-4 text-gray-600">
                      {room.capacity} Guests
                    </td>

                    <td className="p-4">
                      <select
                        value={room.status}
                        onChange={(e) =>
                          handleStatusChange(room._id, e.target.value)
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border outline-none cursor-pointer ${
                          room.status === "Available"
                            ? "bg-green-100 text-green-700 border-green-200"
                            : room.status === "Occupied"
                              ? "bg-orange-100 text-orange-700 border-orange-200"
                              : room.status === "Cleaning"
                                ? "bg-blue-100 text-blue-700 border-blue-200"
                                : "bg-red-100 text-red-700 border-red-200"
                        }`}
                      >
                        <option value="Available">Available</option>
                        <option value="Occupied">Occupied</option>
                        <option value="Cleaning">Cleaning</option>
                        <option value="Maintenance">Maintenance</option>
                      </select>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleEdit(room)}
                          className="text-blue-600 hover:text-blue-800"
                          title="Edit"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => handleDelete(room._id)}
                          className="text-red-500 hover:text-red-700"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Add Room Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  {editingRoomId ? "Edit Hotel Room" : "Add Hotel Room"}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Add room information to your hotel
                </p>
              </div>

              {/* <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-gray-500 hover:text-gray-800 text-2xl"
              >
                ×
              </button> */}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#FF6B00] text-white font-medium hover:bg-[#e85f00]"
              >
                {editingRoomId ? "Update Room" : "Save Room"}
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Room Number + Room Type */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Room Number
                  </label>

                  <input
                    type="text"
                    name="roomNumber"
                    value={formData.roomNumber}
                    onChange={handleChange}
                    placeholder="Example: 101"
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Room Type
                  </label>

                  <select
                    name="roomType"
                    value={formData.roomType}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Single">Single</option>
                    <option value="Double">Double</option>
                    <option value="Deluxe">Deluxe</option>
                    <option value="Suite">Suite</option>
                  </select>
                </div>
              </div>

              {/* Floor + Price */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Floor
                  </label>

                  <input
                    type="number"
                    name="floor"
                    value={formData.floor}
                    onChange={handleChange}
                    placeholder="Example: 1"
                    min="0"
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price / Night
                  </label>

                  <input
                    type="number"
                    name="pricePerNight"
                    value={formData.pricePerNight}
                    onChange={handleChange}
                    placeholder="Example: 2500"
                    min="0"
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Capacity + Bed Type */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Capacity
                  </label>

                  <input
                    type="number"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleChange}
                    min="1"
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bed Type
                  </label>

                  <select
                    name="bedType"
                    value={formData.bedType}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Single Bed">Single Bed</option>
                    <option value="Double Bed">Double Bed</option>
                    <option value="Queen Bed">Queen Bed</option>
                    <option value="King Bed">King Bed</option>
                  </select>
                </div>
              </div>

              {/* Amenities */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amenities
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {["AC", "TV", "WiFi", "Room Service"].map((amenity) => (
                    <label
                      key={amenity}
                      className="flex items-center gap-2 border rounded-lg px-3 py-2 cursor-pointer hover:bg-gray-50"
                    >
                      <input
                        type="checkbox"
                        checked={formData.amenities.includes(amenity)}
                        onChange={() => handleAmenityChange(amenity)}
                      />

                      <span className="text-sm text-gray-700">{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Enter room description..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#FF6B00] text-white font-medium hover:bg-[#e85f00]"
                >
                  Save Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomDetails;

import React, { useEffect, useState } from "react";
import axios from "axios";
import { Plus, Pencil, Trash2, Users, Search } from "lucide-react";

const AddGuest = () => {
  const [guests, setGuests] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingGuestId, setEditingGuestId] = useState(null);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    guestName: "",
    phone: "",
    email: "",
    idProofType: "Aadhaar",
    idProofNumber: "",
    address: "",
    numberOfGuests: 1,
    roomId: "",
    checkInDate: "",
    expectedCheckOutDate: "",
    status: "Reserved",
    notes: "",
  });

  const fetchGuests = async () => {
    try {
      const response = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/hotel/guests",
      );

      setGuests(response.data.data || []);
    } catch (error) {
      console.error("Error fetching guests:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRooms = async () => {
    try {
      const response = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/hotel/rooms",
      );

      setRooms(response.data.data || []);
    } catch (error) {
      console.error("Error fetching rooms:", error);
    }
  };

  useEffect(() => {
    fetchGuests();
    fetchRooms();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddGuest = () => {
    setEditingGuestId(null);

    setFormData({
      guestName: "",
      phone: "",
      email: "",
      idProofType: "Aadhaar",
      idProofNumber: "",
      address: "",
      numberOfGuests: 1,
      roomId: "",
      checkInDate: "",
      expectedCheckOutDate: "",
      status: "Reserved",
      notes: "",
    });

    setShowModal(true);
  };

  const handleEdit = (guest) => {
    setEditingGuestId(guest._id);

    setFormData({
      guestName: guest.guestName || "",
      phone: guest.phone || "",
      email: guest.email || "",
      idProofType: guest.idProofType || "Aadhaar",
      idProofNumber: guest.idProofNumber || "",
      address: guest.address || "",
      numberOfGuests: guest.numberOfGuests || 1,
      roomId: guest.roomId?._id || guest.roomId || "",
      checkInDate: guest.checkInDate ? guest.checkInDate.substring(0, 10) : "",
      expectedCheckOutDate: guest.expectedCheckOutDate
        ? guest.expectedCheckOutDate.substring(0, 10)
        : "",
      status: guest.status || "Reserved",
      notes: guest.notes || "",
    });

    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const guestData = {
        ...formData,
        numberOfGuests: Number(formData.numberOfGuests),
      };

      if (editingGuestId) {
        await axios.put(
          `https://rentapp-api-vxdq.onrender.com/api/hotel/guests/${editingGuestId}`,
          guestData,
        );

        alert("Guest updated successfully!");
      } else {
        await axios.post(
          "https://rentapp-api-vxdq.onrender.com/api/hotel/guests",
          guestData,
        );

        alert("Guest added successfully!");
      }

      setShowModal(false);
      setEditingGuestId(null);

      fetchGuests();
    } catch (error) {
      console.error("Error saving guest:", error);

      alert(error.response?.data?.message || "Failed to save guest");
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this guest?",
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `https://rentapp-api-vxdq.onrender.com/api/hotel/guests/${id}`,
      );

      alert("Guest deleted successfully!");

      fetchGuests();
    } catch (error) {
      console.error("Error deleting guest:", error);

      alert(error.response?.data?.message || "Failed to delete guest");
    }
  };

  const filteredGuests = guests.filter((guest) => {
    const searchText = search.toLowerCase();

    return (
      guest.guestName?.toLowerCase().includes(searchText) ||
      guest.phone?.toLowerCase().includes(searchText) ||
      guest.roomId?.roomNumber?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Guest Details
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage hotel guests and reservations
          </p>
        </div>

        <button
          onClick={handleAddGuest}
          className="flex items-center justify-center gap-2 bg-[#FF6B00] hover:bg-[#e85f00] text-white px-5 py-2.5 rounded-lg font-medium transition"
        >
          <Plus size={19} />
          Add Guest
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Total Guests</p>

          <h2 className="text-2xl font-semibold text-gray-800 mt-1">
            {guests.length}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Reserved</p>

          <h2 className="text-2xl font-semibold text-blue-600 mt-1">
            {guests.filter((guest) => guest.status === "Reserved").length}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Checked-In</p>

          <h2 className="text-2xl font-semibold text-green-600 mt-1">
            {guests.filter((guest) => guest.status === "Checked-In").length}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Checked-Out</p>

          <h2 className="text-2xl font-semibold text-orange-600 mt-1">
            {guests.filter((guest) => guest.status === "Checked-Out").length}
          </h2>
        </div>
      </div>

      {/* SEARCH */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search guest, phone or room..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-orange-200"
          />
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="font-semibold text-gray-800">Guest List</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading guests...</div>
        ) : filteredGuests.length === 0 ? (
          <div className="p-10 text-center">
            <Users size={40} className="mx-auto text-gray-300 mb-3" />

            <p className="text-gray-500">No guests found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead className="bg-gray-50">
                <tr className="text-left text-sm text-gray-600">
                  <th className="p-4">Guest</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Room</th>
                  <th className="p-4">Guests</th>
                  <th className="p-4">Check-In</th>
                  <th className="p-4">Check-Out</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredGuests.map((guest) => (
                  <tr key={guest._id} className="border-t hover:bg-gray-50">
                    <td className="p-4">
                      <div className="font-medium text-gray-800">
                        {guest.guestName}
                      </div>

                      {guest.email && (
                        <div className="text-xs text-gray-500">
                          {guest.email}
                        </div>
                      )}
                    </td>

                    <td className="p-4 text-sm">{guest.phone}</td>

                    <td className="p-4">
                      <span className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-sm font-medium">
                        {guest.roomId?.roomNumber || "N/A"}
                      </span>
                    </td>

                    <td className="p-4 text-sm">{guest.numberOfGuests}</td>

                    <td className="p-4 text-sm">
                      {guest.checkInDate
                        ? new Date(guest.checkInDate).toLocaleDateString()
                        : "-"}
                    </td>

                    <td className="p-4 text-sm">
                      {guest.expectedCheckOutDate
                        ? new Date(
                            guest.expectedCheckOutDate,
                          ).toLocaleDateString()
                        : "-"}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-lg text-xs font-medium ${
                          guest.status === "Reserved"
                            ? "bg-blue-100 text-blue-700"
                            : guest.status === "Checked-In"
                              ? "bg-green-100 text-green-700"
                              : guest.status === "Checked-Out"
                                ? "bg-orange-100 text-orange-700"
                                : "bg-red-100 text-red-700"
                        }`}
                      >
                        {guest.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleEdit(guest)}
                          className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(guest._id)}
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 size={17} />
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

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between p-5 border-b">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  {editingGuestId ? "Edit Guest" : "Add Hotel Guest"}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Enter guest and reservation details
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Guest Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Guest Name *
                  </label>

                  <input
                    type="text"
                    name="guestName"
                    value={formData.guestName}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-orange-200"
                    placeholder="Enter guest name"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone *
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-orange-200"
                    placeholder="Enter phone number"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-orange-200"
                    placeholder="Enter email"
                  />
                </div>

                {/* ID Proof */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ID Proof Type *
                  </label>

                  <select
                    name="idProofType"
                    value={formData.idProofType}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg px-3 py-2.5 outline-none"
                  >
                    <option value="Aadhaar">Aadhaar</option>
                    <option value="Passport">Passport</option>
                    <option value="Driving License">Driving License</option>
                    <option value="Voter ID">Voter ID</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* ID Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ID Proof Number *
                  </label>

                  <input
                    type="text"
                    name="idProofNumber"
                    value={formData.idProofNumber}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-orange-200"
                    placeholder="Enter ID number"
                  />
                </div>

                {/* Number Guests */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Number of Guests *
                  </label>

                  <input
                    type="number"
                    name="numberOfGuests"
                    value={formData.numberOfGuests}
                    onChange={handleChange}
                    min="1"
                    required
                    className="w-full border rounded-lg px-3 py-2.5 outline-none"
                  />
                </div>

                {/* Room */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Room *
                  </label>

                  <select
                    name="roomId"
                    value={formData.roomId}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg px-3 py-2.5 outline-none"
                  >
                    <option value="">Select Room</option>

                    {rooms.map((room) => (
                      <option key={room._id} value={room._id}>
                        Room {room.roomNumber} - {room.roomType} - ₹
                        {room.pricePerNight}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Check In */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check-In Date *
                  </label>

                  <input
                    type="date"
                    name="checkInDate"
                    value={formData.checkInDate}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg px-3 py-2.5 outline-none"
                  />
                </div>

                {/* Check Out */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Expected Check-Out *
                  </label>

                  <input
                    type="date"
                    name="expectedCheckOutDate"
                    value={formData.expectedCheckOutDate}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg px-3 py-2.5 outline-none"
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-3 py-2.5 outline-none"
                  >
                    <option value="Reserved">Reserved</option>
                    <option value="Checked-In">Checked-In</option>
                    <option value="Checked-Out">Checked-Out</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>

                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows="2"
                  className="w-full border rounded-lg px-3 py-2.5 outline-none resize-none"
                  placeholder="Enter guest address"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>

                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows="2"
                  className="w-full border rounded-lg px-3 py-2.5 outline-none resize-none"
                  placeholder="Additional notes"
                />
              </div>

              {/* BUTTONS */}
              <div className="flex justify-end gap-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#FF6B00] hover:bg-[#e85f00] text-white font-medium"
                >
                  {editingGuestId ? "Update Guest" : "Save Guest"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddGuest;

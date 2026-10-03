import React, { useEffect, useState } from "react";
import axios from "axios";
import { Search, LogOut, User, BedDouble, CalendarDays } from "lucide-react";

const CheckOut = () => {
  const [guests, setGuests] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    fetchGuests();
  }, []);

  const handleCheckOut = async (guest) => {
    const confirmCheckOut = window.confirm(
      `Check out ${guest.guestName} from Room ${guest.roomId?.roomNumber}?`,
    );

    if (!confirmCheckOut) return;

    try {
      await axios.post(
        `https://rentapp-api-vxdq.onrender.com/api/hotel/check-out/${guest._id}`,
      );

      alert("Guest checked out successfully!");

      fetchGuests();
    } catch (error) {
      console.error("Check-out error:", error);

      alert(error.response?.data?.message || "Failed to check out guest");
    }
  };

  const filteredGuests = guests.filter((guest) => {
    const searchText = search.toLowerCase();

    return (
      guest.status === "Checked-In" &&
      (guest.guestName?.toLowerCase().includes(searchText) ||
        guest.phone?.toLowerCase().includes(searchText) ||
        guest.roomId?.roomNumber?.toLowerCase().includes(searchText))
    );
  });

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-800">
          Guest Check-Out
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          Check out guests and move rooms to housekeeping
        </p>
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
          <h2 className="font-semibold text-gray-800">Checked-In Guests</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading guests...</div>
        ) : filteredGuests.length === 0 ? (
          <div className="p-10 text-center">
            <LogOut size={40} className="mx-auto text-gray-300 mb-3" />

            <p className="text-gray-500">
              No checked-in guests available for check-out.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px]">
              <thead className="bg-gray-50">
                <tr className="text-left text-sm text-gray-600">
                  <th className="p-4">Guest</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Room</th>
                  <th className="p-4">Guests</th>
                  <th className="p-4">Check-In</th>
                  <th className="p-4">Expected Check-Out</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredGuests.map((guest) => (
                  <tr key={guest._id} className="border-t hover:bg-gray-50">
                    {/* GUEST */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                          <User size={20} className="text-green-600" />
                        </div>

                        <div>
                          <p className="font-medium text-gray-800">
                            {guest.guestName}
                          </p>

                          {guest.email && (
                            <p className="text-xs text-gray-500">
                              {guest.email}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* PHONE */}
                    <td className="p-4 text-sm">{guest.phone}</td>

                    {/* ROOM */}
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <BedDouble size={18} className="text-blue-600" />

                        <div>
                          <p className="font-medium">
                            Room {guest.roomId?.roomNumber}
                          </p>

                          <p className="text-xs text-gray-500">
                            {guest.roomId?.roomType}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* GUEST COUNT */}
                    <td className="p-4 text-sm">{guest.numberOfGuests}</td>

                    {/* CHECK-IN */}
                    <td className="p-4 text-sm">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={16} className="text-gray-400" />

                        {guest.checkInDate
                          ? new Date(guest.checkInDate).toLocaleDateString()
                          : "-"}
                      </div>
                    </td>

                    {/* EXPECTED CHECK-OUT */}
                    <td className="p-4 text-sm">
                      {guest.expectedCheckOutDate
                        ? new Date(
                            guest.expectedCheckOutDate,
                          ).toLocaleDateString()
                        : "-"}
                    </td>

                    {/* ACTION */}
                    <td className="p-4">
                      <button
                        onClick={() => handleCheckOut(guest)}
                        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                      >
                        <LogOut size={17} />
                        Check-Out
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckOut;

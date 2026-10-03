import React, { useEffect, useState } from "react";
import axios from "axios";

const AllocationList = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetchAllocations();
  }, []);

  const fetchAllocations = async () => {
    try {
      const res = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/allocation/all",
      );

      console.log("API DATA:", res.data);

      setData(res.data.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  const deleteAllocation = async (id) => {
    try {
      await axios.delete(
        `https://rentapp-api-vxdq.onrender.com/api/allocation/${id}`,
      );

      // remove from UI instantly
      setData((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">Allocation List</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full border text-sm text-center">
          <thead className="bg-blue-100">
            <tr>
              <th className="border px-4 py-2">Tenant name</th>
              <th className="border px-4 py-2">Key Handover Date</th>
              <th className="border px-4 py-2">Phone</th>
              <th className="border px-4 py-2">Total member</th>
              <th className="border px-4 py-2">House No</th>
              <th className="border px-4 py-2">Location</th>
              <th className="border px-4 py-2">Rent Amount</th>
              <th className="border px-4 py-2">Advance Amount</th>
              <th className="border px-4 py-2">Note</th>
              <th className="border px-4 py-2">Status</th>
              <th className="border px-4 py-2">Delete</th>
            </tr>
          </thead>

          <tbody>
            {data.length > 0 ? (
              data.map((item, index) => (
                <tr key={index}>
                  <td className="border px-4 py-2">{item.tenantName}</td>
                  <td className="border px-4 py-2">
                    {new Date(item.keyHandoverDate).toLocaleDateString("en-GB")}
                  </td>

                  <td className="border px-4 py-2">{item.phone}</td>
                  <td className="border px-4 py-2">{item.totalMembers}</td>

                  <td className="border px-4 py-2">
                    {item.houseNumber || item.houseId?.houseNumber || "-"}
                  </td>

                  <td className="border px-4 py-2">
                    {item.houseLocation || "—"}
                  </td>

                  <td className="border px-4 py-2">{item.rentAmount}</td>
                  <td className="border px-4 py-2">{item.advanceAmount}</td>
                  <td className="border px-4 py-2">{item.notes}</td>

                  <td className="border px-4 py-2">
                    <span
                      className={`px-3 py-1 rounded-full text-white text-xs ${
                        item.status === "Active" ? "bg-green-500" : "bg-red-500"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="border px-4 py-2">
                    <button
                      onClick={() => deleteAllocation(item._id)}
                      className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="py-4 text-gray-400">
                  No Allocation Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllocationList;

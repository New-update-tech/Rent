import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";
import useApi from "../hook/useApi.js";

const AllocationList = () => {
  const api = useApi();
  const { isLoaded, isSignedIn } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchAllocations = useCallback(async () => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setError("Please sign in to view allocations.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await api.get("/api/allocation/all");

      setData(res.data.data || []);
    } catch (err) {
      console.error(
        "Fetch allocations failed:",
        err.response?.status,
        err.response?.data || err.message,
      );

      setError(
        err.response?.data?.message ||
          "Unable to load allocations. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [api, isLoaded, isSignedIn]);

  useEffect(() => {
    fetchAllocations();
  }, [fetchAllocations]);

  const deleteAllocation = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this allocation?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      const res = await api.delete(`/api/allocation/${id}`);

      console.log("DELETE ALLOCATION SUCCESS:", res.data);

      setData((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      console.error("DELETE STATUS:", err.response?.status);
      console.error("DELETE RESPONSE:", err.response?.data);
      console.error("DELETE ERROR:", err.message);

      alert(err.response?.data?.message || "Failed to delete allocation.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F3F2F9]">
      <Sidebar />
      <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col ml-0 md:ml-64">
        <Header title="Allocation List" showBack={true} />
        <div className="p-6">
          <div className="p-6 bg-white rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Allocation List</h2>

        <button
          onClick={fetchAllocations}
          disabled={loading}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="py-6 text-center text-gray-500">Loading allocations...</p>
      ) : error ? (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          <p>{error}</p>
          <button onClick={fetchAllocations} className="mt-2 underline">
            Try again
          </button>
        </div>
      ) : (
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
                data.map((item) => (
                  <tr key={item._id}>
                    <td className="border px-4 py-2">
                      {item.tenantName || "-"}
                    </td>

                    <td className="border px-4 py-2">
                      {item.keyHandoverDate
                        ? new Date(item.keyHandoverDate).toLocaleDateString(
                            "en-GB",
                          )
                        : "-"}
                    </td>

                    <td className="border px-4 py-2">{item.phone || "-"}</td>
                    <td className="border px-4 py-2">
                      {item.totalMembers ?? "-"}
                    </td>

                    <td className="border px-4 py-2">
                      {item.houseNumber || item.houseId?.houseNumber || "-"}
                    </td>

                    <td className="border px-4 py-2">
                      {item.houseLocation || "-"}
                    </td>

                    <td className="border px-4 py-2">{item.rentAmount ?? 0}</td>
                    <td className="border px-4 py-2">
                      {item.advanceAmount ?? 0}
                    </td>
                    <td className="border px-4 py-2">{item.notes || "-"}</td>

                    <td className="border px-4 py-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs text-white ${
                          item.status === "Active"
                            ? "bg-green-500"
                            : "bg-red-500"
                        }`}
                      >
                        {item.status || "Unknown"}
                      </span>
                    </td>

                    <td className="border px-4 py-2">
                      <button
                        onClick={() => deleteAllocation(item._id)}
                        disabled={deletingId === item._id}
                        className="rounded bg-red-500 px-3 py-1 text-white hover:bg-red-600 disabled:opacity-50"
                      >
                        {deletingId === item._id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={11} className="py-4 text-gray-400">
                    No Allocation Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllocationList;

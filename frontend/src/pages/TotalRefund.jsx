import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";
import useApi from "../hook/useApi";

const TotalRefund = () => {
  const api = useApi();
  const { isLoaded, isSignedIn } = useAuth();
  const [sendoffs, setSendoffs] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [sendoffId, setSendoffId] = useState("");
  const [damageCost, setDamageCost] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchData = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;

    setError("");
    const [sendoffResult, refundResult] = await Promise.allSettled([
      api.get("/api/sendoff/all"),
      api.get("/api/refund/all"),
    ]);

    const errors = [];

    if (sendoffResult.status === "fulfilled") {
      setSendoffs(
        Array.isArray(sendoffResult.value.data?.data)
          ? sendoffResult.value.data.data
          : [],
      );
    } else {
      console.error(
        "Sendoff load error:",
        sendoffResult.reason?.response?.data || sendoffResult.reason?.message,
      );
      setSendoffs([]);
      errors.push("sendoff records");
    }

    if (refundResult.status === "fulfilled") {
      setRefunds(
        Array.isArray(refundResult.value.data?.data)
          ? refundResult.value.data.data
          : [],
      );
    } else {
      console.error(
        "Refund list load error:",
        refundResult.reason?.response?.data || refundResult.reason?.message,
      );
      setRefunds([]);
      errors.push("saved refunds");
    }

    if (errors.length > 0) {
      setError(`Failed to load ${errors.join(" and ")}.`);
    }
  }, [api, isLoaded, isSignedIn]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCalculate = async (e) => {
    e.preventDefault();
    if (!sendoffId) {
      setError("Please select a sendoff record.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const res = await api.post("/api/refund/create", {
        sendoffId,
        damageCost: damageCost === "" ? 0 : Number(damageCost),
      });
      setData(res.data?.data || null);
      setDamageCost("");
      await fetchData();
    } catch (err) {
      console.error("Refund calculate error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to calculate refund.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F3F2F9]">
      <Sidebar />
      <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col ml-0 md:ml-64">
        <Header title="Total Refund" showBack={true} />

        <div className="p-6 space-y-6">
          <form
            onSubmit={handleCalculate}
            className="bg-white p-5 rounded-2xl shadow space-y-4"
          >
            <h2 className="text-lg font-semibold">Calculate Refund</h2>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Tenant Exit Record
                </label>
                <select
                  value={sendoffId}
                  onChange={(e) => setSendoffId(e.target.value)}
                  className="w-full border rounded-lg p-2.5 bg-white"
                >
                  <option value="">Select tenant exit record</option>
                  {sendoffs.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.tenantName || "Tenant"} - House{" "}
                      {item.houseNumber || "-"} (Adv: ₹{item.advance ?? 0})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Damage Cost (Optional)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={damageCost}
                  onChange={(e) => setDamageCost(e.target.value)}
                  className="w-full border rounded-lg p-2.5"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !isSignedIn}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium disabled:opacity-50"
              >
                {loading ? "Calculating..." : "Calculate Refund"}
              </button>
            </div>
          </form>

          {data && (
            <div className="bg-white p-5 shadow rounded-2xl space-y-1">
              <h3 className="font-semibold mb-2">Latest Refund Summary</h3>
              <p>Tenant: {data.tenantName || "-"}</p>
              <p>Property No: {data.houseNumber || "-"}</p>
              <p>Advance: ₹{data.advanceAmount ?? 0}</p>
              <p>Pending Rent: ₹{data.pendingRent ?? 0}</p>
              <p>Maintenance: ₹{data.maintenanceCost ?? 0}</p>
              <p>Damage: ₹{data.damageCost ?? 0}</p>
              <p className="font-bold text-green-600 pt-1">
                Refund: ₹{data.refundAmount ?? 0}
              </p>
            </div>
          )}

          <div className="bg-white p-5 shadow rounded-2xl overflow-x-auto">
            <h2 className="text-lg font-semibold mb-4">Saved Refunds</h2>
            <table className="w-full text-sm text-center border-collapse">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-3 py-2">Tenant</th>
                  <th className="border px-3 py-2">Property No</th>
                  <th className="border px-3 py-2">Advance</th>
                  <th className="border px-3 py-2">Pending Rent</th>
                  <th className="border px-3 py-2">Maintenance</th>
                  <th className="border px-3 py-2">Damage</th>
                  <th className="border px-3 py-2">Total Deduction</th>
                  <th className="border px-3 py-2">Refund Amount</th>
                </tr>
              </thead>
              <tbody>
                {refunds.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 text-gray-500">
                      No refund records found.
                    </td>
                  </tr>
                ) : (
                  refunds.map((refund) => (
                    <tr key={refund._id} className="hover:bg-gray-50">
                      <td className="border px-3 py-2">
                        {refund.tenantName || "-"}
                      </td>
                      <td className="border px-3 py-2">
                        {refund.houseNumber || "-"}
                      </td>
                      <td className="border px-3 py-2">
                        ₹{refund.advanceAmount ?? 0}
                      </td>
                      <td className="border px-3 py-2">
                        ₹{refund.pendingRent ?? 0}
                      </td>
                      <td className="border px-3 py-2">
                        ₹{refund.maintenanceCost ?? 0}
                      </td>
                      <td className="border px-3 py-2">
                        ₹{refund.damageCost ?? 0}
                      </td>
                      <td className="border px-3 py-2">
                        ₹{refund.totalDeduction ?? 0}
                      </td>
                      <td className="border px-3 py-2 font-semibold text-green-600">
                        ₹{refund.refundAmount ?? 0}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TotalRefund;

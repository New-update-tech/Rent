import React from "react";
import { FiSearch } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const PaymentFilter = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-2xl shadow-md p-5 flex flex-wrap gap-4 items-center">
      <input
        type="text"
        placeholder="Search tenant..."
        className="flex-1 border rounded-xl px-4 py-3"
      />

      {/* Month */}
      <select className="border rounded-xl px-4 py-3">
        <option>All Months</option>
      </select>

      {/* Status */}
      <select className="border rounded-xl px-4 py-3">
        <option>All Status</option>
        <option>Paid</option>
        <option>Pending</option>
        <option>Partial</option>
        <option>Overdue</option>
      </select>

      {/* Payment History */}
      <button
        onClick={() => navigate("/payment-history")}
        className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-medium transition"
      >
        📜 Payment History
      </button>
    </div>
  );
};

export default PaymentFilter;

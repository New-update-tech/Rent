import React from "react";
import { useNavigate } from "react-router-dom";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const PaymentFilter = ({
  search = "",
  setSearch,
  month = "",
  setMonth,
  status = "",
  setStatus,
  monthOptions = [],
}) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-2xl shadow-md p-4 sm:p-5 flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4 sm:items-center">
      <input
        type="text"
        placeholder="Search tenant..."
        value={search}
        onChange={(e) => setSearch?.(e.target.value)}
        className="w-full sm:flex-1 sm:min-w-48 border rounded-xl px-4 py-2.5 sm:py-3"
      />

      {/* Month */}
      <select
        value={month}
        onChange={(e) => setMonth?.(e.target.value)}
        className="w-full sm:w-auto border rounded-xl px-4 py-2.5 sm:py-3 bg-white"
      >
        <option value="">All Months</option>
        {monthOptions.map((m) => (
          <option key={m} value={String(m)}>
            {MONTH_NAMES[Number(m) - 1] || `Month ${m}`}
          </option>
        ))}
      </select>

      {/* Status */}
      <select
        value={status}
        onChange={(e) => setStatus?.(e.target.value)}
        className="w-full sm:w-auto border rounded-xl px-4 py-2.5 sm:py-3 bg-white"
      >
        <option value="">All Status</option>
        <option value="Paid">Paid</option>
        <option value="Pending">Pending</option>
        <option value="Partial">Partial</option>
        <option value="Overdue">Overdue</option>
      </select>

      {/* Payment History */}
      <button
        type="button"
        onClick={() => navigate("/payment-history")}
        className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 sm:py-3 rounded-xl font-medium transition"
      >
        📜 Payment History
      </button>
    </div>
  );
};

export default PaymentFilter;

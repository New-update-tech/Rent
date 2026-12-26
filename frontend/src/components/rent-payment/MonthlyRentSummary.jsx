import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import useApi from "../../hook/useApi";
import ReceiptDialog from "../payment/ReceiptDialog";
import {
  exportMonthlyRentCSV,
  exportMonthlyRentExcel,
} from "../../utils/exportMonthlyRentExcel";

const getCurrentMonthValue = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

const getStatusClass = (status) => {
  if (status === "Paid") return "bg-green-100 text-green-700";
  if (status === "Partial") return "bg-orange-100 text-orange-700";
  return "bg-red-100 text-red-700";
};

const MonthlyRentSummary = () => {
  const api = useApi();
  const { isLoaded, isSignedIn } = useAuth();

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthValue());
  const [taxRate, setTaxRate] = useState(0);
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState([]);
  const [monthLabel, setMonthLabel] = useState("");
  const [loading, setLoading] = useState(false);
  const [receiptTarget, setReceiptTarget] = useState(null);

  const fetchSummary = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;
    if (!/^\d{4}-\d{2}$/.test(selectedMonth)) return;

    const [year, month] = selectedMonth.split("-").map(Number);

    try {
      setLoading(true);
      const res = await api.get("/api/rent-payment/summary", {
        params: { month, year, taxRate },
      });
      setRows(Array.isArray(res.data?.data) ? res.data.data : []);
      setMonthLabel(res.data?.monthLabel || selectedMonth);
    } catch (error) {
      console.error("Failed to fetch monthly rent summary:", error);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [api, isLoaded, isSignedIn, selectedMonth, taxRate]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        String(r.tenantName || "").toLowerCase().includes(q) ||
        String(r.houseNumber || "").toLowerCase().includes(q) ||
        String(r.ebNumber || "").toLowerCase().includes(q),
    );
  }, [rows, search]);

  const totals = useMemo(() => {
    const safeTax = Number.isFinite(Number(taxRate)) ? Number(taxRate) : 0;
    return filteredRows.reduce(
      (acc, r) => {
        const rent = Number(r.rentAmount || 0);
        const paid = Number(r.paidAmount || 0);
        const due = Number(r.dueAmount || 0);
        const tax = Number(((rent * safeTax) / 100).toFixed(2));
        acc.rent += rent;
        acc.paid += paid;
        acc.due += due;
        acc.tax += tax;
        acc.total += rent + tax;
        return acc;
      },
      { rent: 0, paid: 0, due: 0, tax: 0, total: 0 },
    );
  }, [filteredRows, taxRate]);

  const computedRows = useMemo(() => {
    const safeTax = Number.isFinite(Number(taxRate)) ? Number(taxRate) : 0;
    return filteredRows.map((r) => {
      const rent = Number(r.rentAmount || 0);
      const taxAmount = Number(((rent * safeTax) / 100).toFixed(2));
      const totalAmount = Number((rent + taxAmount).toFixed(2));
      return {
        ...r,
        taxRate: safeTax,
        taxAmount,
        totalAmount,
      };
    });
  }, [filteredRows, taxRate]);

  return (
    <div className="space-y-5">
      {/* Controls & Export Bar */}
      <div className="bg-white rounded-2xl shadow-md p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
              Monthly Rent Summary
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              {monthLabel || selectedMonth} · Bill copies, EB numbers & GST/Tax
              export prep
            </p>
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <button
              type="button"
              disabled={computedRows.length === 0}
              onClick={() =>
                exportMonthlyRentExcel(computedRows, {
                  taxRate,
                  monthLabel: monthLabel || selectedMonth,
                })
              }
              className="flex-1 sm:flex-none rounded-lg bg-green-600 hover:bg-green-700 text-white px-4 py-2 text-sm font-semibold disabled:opacity-50"
            >
              Export Excel (.xlsx)
            </button>
            <button
              type="button"
              disabled={computedRows.length === 0}
              onClick={() =>
                exportMonthlyRentCSV(computedRows, {
                  taxRate,
                  monthLabel: monthLabel || selectedMonth,
                })
              }
              className="flex-1 sm:flex-none rounded-lg border border-green-600 bg-green-50 hover:bg-green-100 text-green-700 px-4 py-2 text-sm font-semibold disabled:opacity-50"
            >
              Export CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex flex-col">
            <label className="text-xs text-gray-500 mb-1">Select Month</label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm bg-white w-full"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-xs text-gray-500 mb-1">
              Search Tenant / Property / EB No
            </label>
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm w-full"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-xs text-gray-500 mb-1">
              GST / Tax Rate (Configurable — TBD)
            </label>
            <select
              value={String(taxRate)}
              onChange={(e) => setTaxRate(Number(e.target.value))}
              className="border rounded-lg px-3 py-2 text-sm bg-white w-full"
            >
              <option value="0">0% (TBD — Pending Auditor Confirmation)</option>
              <option value="5">5% GST</option>
              <option value="18">18% GST</option>
            </select>
          </div>
        </div>
      </div>

      {/* KPI Totals */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 sm:p-4">
          <p className="text-xs text-blue-700">Total Rent</p>
          <p className="text-lg sm:text-xl font-bold mt-1">
            ₹{totals.rent.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-xl bg-green-50 border border-green-200 p-3 sm:p-4">
          <p className="text-xs text-green-700">Collected</p>
          <p className="text-lg sm:text-xl font-bold text-green-700 mt-1">
            ₹{totals.paid.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-xl bg-red-50 border border-red-200 p-3 sm:p-4">
          <p className="text-xs text-red-700">Pending Due</p>
          <p className="text-lg sm:text-xl font-bold text-red-700 mt-1">
            ₹{totals.due.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 sm:p-4">
          <p className="text-xs text-amber-800">
            GST / Tax ({taxRate === 0 ? "TBD" : `${taxRate}%`})
          </p>
          <p className="text-lg sm:text-xl font-bold text-amber-800 mt-1">
            ₹{totals.tax.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="col-span-2 lg:col-span-1 rounded-xl bg-purple-50 border border-purple-200 p-3 sm:p-4">
          <p className="text-xs text-purple-700">Total Amount</p>
          <p className="text-lg sm:text-xl font-bold text-purple-700 mt-1">
            ₹{totals.total.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Responsive List */}
      <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6">
        {loading ? (
          <p className="py-8 text-center text-sm text-gray-500">
            Loading monthly rent summary...
          </p>
        ) : computedRows.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500">
            No tenant rent records found for {monthLabel || selectedMonth}.
          </p>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="space-y-3 md:hidden">
              {computedRows.map((row) => (
                <div
                  key={row._id}
                  className="rounded-xl border border-gray-200 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 truncate">
                        {row.tenantName}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        Property {row.houseNumber || "-"} · EB:{" "}
                        {row.ebNumber || "-"}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusClass(row.status)}`}
                    >
                      {row.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded bg-gray-50 p-2">
                      <p className="text-gray-500">Monthly Rent</p>
                      <p className="font-semibold">₹{row.rentAmount}</p>
                    </div>
                    <div className="rounded bg-purple-50 p-2">
                      <p className="text-gray-500">
                        Total ({taxRate === 0 ? "0% TBD" : `${taxRate}%`})
                      </p>
                      <p className="font-bold text-purple-700">
                        ₹{row.totalAmount}
                      </p>
                    </div>
                    <div className="rounded bg-green-50 p-2">
                      <p className="text-gray-500">Paid</p>
                      <p className="font-semibold text-green-700">
                        ₹{row.paidAmount}
                      </p>
                    </div>
                    <div className="rounded bg-red-50 p-2">
                      <p className="text-gray-500">Due</p>
                      <p className="font-semibold text-red-600">
                        ₹{row.dueAmount}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setReceiptTarget(row)}
                    className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white py-2 text-sm font-semibold"
                  >
                    Bill Copy / Receipt
                  </button>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block w-full overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100 border-b">
                  <tr>
                    <th className="p-3 text-left">Tenant Name</th>
                    <th className="p-3 text-left">Property Number</th>
                    <th className="p-3 text-left">EB Number</th>
                    <th className="p-3 text-right">Monthly Rent</th>
                    <th className="p-3 text-right">Paid</th>
                    <th className="p-3 text-right">Due</th>
                    <th className="p-3 text-right">
                      GST / Tax ({taxRate === 0 ? "0% TBD" : `${taxRate}%`})
                    </th>
                    <th className="p-3 text-right">Total Amount</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3 text-center">Bill Copy / Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {computedRows.map((row) => (
                    <tr key={row._id} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-medium">{row.tenantName}</td>
                      <td className="p-3">{row.houseNumber || "-"}</td>
                      <td className="p-3">{row.ebNumber || "-"}</td>
                      <td className="p-3 text-right">
                        ₹{row.rentAmount.toLocaleString("en-IN")}
                      </td>
                      <td className="p-3 text-right text-green-600 font-semibold">
                        ₹{row.paidAmount.toLocaleString("en-IN")}
                      </td>
                      <td className="p-3 text-right text-red-600 font-semibold">
                        ₹{row.dueAmount.toLocaleString("en-IN")}
                      </td>
                      <td className="p-3 text-right text-amber-700">
                        ₹{row.taxAmount.toLocaleString("en-IN")}
                      </td>
                      <td className="p-3 text-right font-bold text-purple-700">
                        ₹{row.totalAmount.toLocaleString("en-IN")}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusClass(row.status)}`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => setReceiptTarget(row)}
                          className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
                        >
                          View / Download / Share
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <ReceiptDialog
        open={Boolean(receiptTarget)}
        payment={receiptTarget}
        tenant={receiptTarget}
        house={receiptTarget}
        onClose={() => setReceiptTarget(null)}
      />
    </div>
  );
};

export default MonthlyRentSummary;

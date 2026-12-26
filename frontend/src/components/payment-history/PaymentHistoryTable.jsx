import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import ReceiptDialog from "../payment/ReceiptDialog";
import PaymentDialog from "../payment/PaymentDialog";
import useApi from "../../hook/useApi";

const getCurrentMonthValue = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

const getStatusBadge = (status) => {
  if (status === "Paid") {
    return (
      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
        Paid
      </span>
    );
  }
  if (status === "Partial") {
    return (
      <span className="inline-flex items-center rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
        Partial
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
      Not Paid
    </span>
  );
};

const PaymentHistoryTable = () => {
  const api = useApi();
  const { isLoaded, isSignedIn } = useAuth();
  const [payments, setPayments] = useState([]);
  const [monthlyRows, setMonthlyRows] = useState([]);
  const [monthLabel, setMonthLabel] = useState("");
  const [search, setSearch] = useState("");
  const [fromMonth, setFromMonth] = useState(getCurrentMonthValue());
  const [fromDate, setFromDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [method, setMethod] = useState("");
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [collectTarget, setCollectTarget] = useState(null);
  const [openReceipt, setOpenReceipt] = useState(false);
  const [receiptAction, setReceiptAction] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(false);

  const fetchHistory = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;

    try {
      const res = await api.get("/api/payment-history", {
        params: {
          search: search || undefined,
          fromMonth: fromMonth || undefined,
          fromDate: fromDate || undefined,
          paymentMethod: method || undefined,
        },
      });

      setPayments(res.data?.data || []);
    } catch (err) {
      console.log(err);
    }
  }, [api, isLoaded, isSignedIn, search, fromMonth, fromDate, method]);

  const fetchMonthlyStatus = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;

    try {
      setLoadingStatus(true);
      const res = await api.get("/api/payment-history/monthly-status", {
        params: {
          fromMonth: fromMonth || undefined,
          fromDate: fromDate || undefined,
          search: search || undefined,
          status: statusFilter || undefined,
        },
      });
      setMonthlyRows(res.data?.data || []);
      setMonthLabel(res.data?.monthLabel || fromMonth);
    } catch (err) {
      console.error("Failed to fetch monthly tenant status:", err);
      setMonthlyRows([]);
    } finally {
      setLoadingStatus(false);
    }
  }, [api, isLoaded, isSignedIn, fromMonth, fromDate, search, statusFilter]);

  useEffect(() => {
    fetchHistory();
    fetchMonthlyStatus();
  }, [fetchHistory, fetchMonthlyStatus]);

  const openReceiptWithAction = (payment, action = null) => {
    setSelectedPayment(payment);
    setReceiptAction(action);
    setOpenReceipt(true);
  };

  const paidCount = monthlyRows.filter((r) => r.status === "Paid").length;
  const partialCount = monthlyRows.filter((r) => r.status === "Partial").length;
  const unpaidCount = monthlyRows.filter((r) => r.status === "Not Paid").length;

  return (
    <div className="space-y-6">
      {/* Filters Card */}
      <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-xl sm:text-2xl font-bold">Payment History & Arrears</h2>
          {monthLabel && (
            <span className="text-xs sm:text-sm font-medium rounded-full bg-indigo-50 text-indigo-700 px-3 py-1">
              Viewing: {monthLabel}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="flex flex-col">
            <label className="text-xs text-gray-500 mb-1">Search Tenant / Property</label>
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm w-full"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-xs text-gray-500 mb-1">From Month</label>
            <input
              type="month"
              value={fromMonth}
              onChange={(e) => {
                setFromMonth(e.target.value);
                setFromDate("");
              }}
              className="border rounded-lg px-3 py-2 text-sm w-full bg-white"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-xs text-gray-500 mb-1">From Date (Optional)</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm w-full bg-white"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-xs text-gray-500 mb-1">Tenant Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm w-full bg-white"
            >
              <option value="">All Status</option>
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Not Paid">Not Paid</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-xs text-gray-500 mb-1">Method (Transactions)</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm w-full bg-white"
            >
              <option value="">All Methods</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-green-50 border border-green-200 px-3 py-1 text-green-700 font-medium">
              Paid: {paidCount}
            </span>
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-orange-700 font-medium">
              Partial: {partialCount}
            </span>
            <span className="rounded-full bg-red-50 border border-red-200 px-3 py-1 text-red-700 font-medium">
              Not Paid: {unpaidCount}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setFromMonth(getCurrentMonthValue());
              setFromDate("");
              setStatusFilter("");
              setMethod("");
            }}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-gray-700"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Every Tenant Status for Selected Month (Direct Past-Month Arrears Collect) */}
      <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6">
        <h3 className="text-lg font-bold mb-4">
          Tenant Payment Status ({monthLabel || "Selected Month"})
        </h3>

        {loadingStatus ? (
          <p className="py-6 text-center text-sm text-gray-500">
            Loading tenant payment statuses...
          </p>
        ) : monthlyRows.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">
            No tenants found for this month.
          </p>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="space-y-3 md:hidden">
              {monthlyRows.map((row) => (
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
                        Property {row.houseNumber || "-"} · {row.city || "-"}
                      </p>
                    </div>
                    {getStatusBadge(row.status)}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded bg-gray-50 p-2">
                      <p className="text-gray-500">Rent</p>
                      <p className="font-semibold">₹{row.rentAmount}</p>
                    </div>
                    <div className="rounded bg-green-50 p-2">
                      <p className="text-gray-500">Paid</p>
                      <p className="font-semibold text-green-700">₹{row.paidAmount}</p>
                    </div>
                    <div className="rounded bg-red-50 p-2">
                      <p className="text-gray-500">Due</p>
                      <p className="font-semibold text-red-600">₹{row.dueAmount}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {row.status !== "Paid" && (
                      <button
                        type="button"
                        onClick={() => setCollectTarget(row)}
                        className="flex-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white py-2 text-sm font-semibold"
                      >
                        {row.status === "Partial"
                          ? "Collect Balance"
                          : "Collect Arrears"}
                      </button>
                    )}
                    {row.paidAmount > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          openReceiptWithAction(
                            {
                              ...row,
                              amount: row.paidAmount,
                              tenantId: {
                                tenantName: row.tenantName,
                                phone: row.phone,
                              },
                              houseId: {
                                houseNumber: row.houseNumber,
                                city: row.city,
                                address: row.address,
                                ebNumber: row.ebNumber,
                              },
                            },
                            null,
                          )
                        }
                        className="flex-1 rounded-lg bg-green-600 hover:bg-green-700 text-white py-2 text-sm font-semibold"
                      >
                        Bill / Receipt
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block w-full overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 border-b">
                  <tr>
                    <th className="p-3 text-left">Tenant</th>
                    <th className="p-3 text-left">Property</th>
                    <th className="p-3 text-center">Month</th>
                    <th className="p-3 text-center">Rent</th>
                    <th className="p-3 text-center">Paid</th>
                    <th className="p-3 text-center">Due</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyRows.map((row) => (
                    <tr key={row._id} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-medium">{row.tenantName}</td>
                      <td className="p-3">{row.houseNumber || "-"}</td>
                      <td className="p-3 text-center">{row.monthLabel}</td>
                      <td className="p-3 text-center">₹{row.rentAmount}</td>
                      <td className="p-3 text-center font-semibold text-green-600">
                        ₹{row.paidAmount}
                      </td>
                      <td className="p-3 text-center font-semibold text-red-600">
                        ₹{row.dueAmount}
                      </td>
                      <td className="p-3 text-center">
                        {getStatusBadge(row.status)}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex justify-center gap-2">
                          {row.status !== "Paid" && (
                            <button
                              type="button"
                              onClick={() => setCollectTarget(row)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white ${
                                row.status === "Partial"
                                  ? "bg-orange-500 hover:bg-orange-600"
                                  : "bg-blue-600 hover:bg-blue-700"
                              }`}
                            >
                              {row.status === "Partial"
                                ? "Collect Balance"
                                : "Collect Arrears"}
                            </button>
                          )}
                          {row.paidAmount > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                openReceiptWithAction(
                                  {
                                    ...row,
                                    amount: row.paidAmount,
                                    tenantId: {
                                      tenantName: row.tenantName,
                                      phone: row.phone,
                                    },
                                    houseId: {
                                      houseNumber: row.houseNumber,
                                      city: row.city,
                                      address: row.address,
                                      ebNumber: row.ebNumber,
                                    },
                                  },
                                  null,
                                )
                              }
                              className="rounded-lg bg-green-600 hover:bg-green-700 px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              Receipt
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Recorded Transaction History */}
      <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6">
        <h3 className="text-lg font-bold mb-4">Transaction Log</h3>

        {/* Mobile Cards */}
        <div className="space-y-3 md:hidden">
          {payments.length > 0 ? (
            payments.map((payment) => (
              <div
                key={payment._id}
                className="rounded-xl border border-gray-200 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">
                      {payment.tenantId?.tenantName || "-"}
                    </p>
                    <p className="text-xs text-gray-500">
                      Property {payment.houseId?.houseNumber || "-"} ·{" "}
                      {new Date(payment.paymentDate).toLocaleDateString("en-GB")}
                    </p>
                  </div>
                  <p className="font-bold text-green-600 shrink-0">
                    ₹{payment.amount}
                  </p>
                </div>
                <p className="text-xs text-gray-600">
                  Method: {payment.paymentMethod}
                  {payment.remarks ? ` · ${payment.remarks}` : ""}
                </p>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openReceiptWithAction(payment, null)}
                    className="flex-1 bg-blue-600 text-white py-1.5 rounded-lg text-xs font-medium"
                  >
                    View Bill
                  </button>
                  <button
                    type="button"
                    onClick={() => openReceiptWithAction(payment, "download")}
                    className="flex-1 bg-green-600 text-white py-1.5 rounded-lg text-xs font-medium"
                  >
                    PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => openReceiptWithAction(payment, "print")}
                    className="flex-1 bg-purple-600 text-white py-1.5 rounded-lg text-xs font-medium"
                  >
                    Print
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="py-6 text-center text-sm text-gray-500">
              No payment transactions found.
            </p>
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block w-full overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="p-3 text-left">Tenant</th>
                <th className="p-3 text-left">Property</th>
                <th className="p-3 text-left">Amount</th>
                <th className="p-3 text-left">Method</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Remarks</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {payments.length > 0 ? (
                payments.map((payment) => (
                  <tr key={payment._id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{payment.tenantId?.tenantName}</td>
                    <td className="p-3">{payment.houseId?.houseNumber}</td>
                    <td className="p-3 font-semibold text-green-600">
                      ₹ {payment.amount}
                    </td>
                    <td className="p-3">{payment.paymentMethod}</td>
                    <td className="p-3">
                      {new Date(payment.paymentDate).toLocaleDateString("en-GB")}
                    </td>
                    <td className="p-3">{payment.remarks || "-"}</td>
                    <td className="p-3">
                      <div className="flex justify-center gap-2">
                        <button
                          type="button"
                          title="View receipt"
                          onClick={() => openReceiptWithAction(payment, null)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          title="Download PDF"
                          onClick={() =>
                            openReceiptWithAction(payment, "download")
                          }
                          className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs"
                        >
                          PDF
                        </button>
                        <button
                          type="button"
                          title="Print receipt"
                          onClick={() => openReceiptWithAction(payment, "print")}
                          className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-lg text-xs"
                        >
                          Print
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    No payment history found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <PaymentDialog
        open={Boolean(collectTarget)}
        payment={collectTarget}
        defaultBusinessType="Residential"
        onClose={() => setCollectTarget(null)}
        onSuccess={(paymentData) => {
          setCollectTarget(null);
          fetchHistory();
          fetchMonthlyStatus();
          if (paymentData) {
            openReceiptWithAction(
              {
                ...paymentData,
                tenantId: {
                  tenantName: paymentData.tenantName,
                  phone: paymentData.phone,
                },
                houseId: {
                  houseNumber: paymentData.houseNumber,
                  city: paymentData.city,
                  address: paymentData.address,
                  ebNumber: paymentData.ebNumber,
                },
              },
              null,
            );
          }
        }}
      />

      <ReceiptDialog
        payment={selectedPayment}
        tenant={selectedPayment?.tenantId || selectedPayment}
        house={selectedPayment?.houseId || selectedPayment}
        open={openReceipt}
        autoAction={receiptAction}
        onActionComplete={() => setReceiptAction(null)}
        onClose={() => {
          setOpenReceipt(false);
          setSelectedPayment(null);
          setReceiptAction(null);
        }}
      />
    </div>
  );
};

export default PaymentHistoryTable;

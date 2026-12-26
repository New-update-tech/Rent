import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import SummaryCards from "./SummaryCards";
import PaymentButton from "./PaymentButton";
import PaymentDialog from "../payment/PaymentDialog";
import ReceiptDialog from "../payment/ReceiptDialog";
import useApi from "../../hook/useApi";

const PaymentTable = ({
  search = "",
  month = "",
  status = "",
  onMonthOptionsChange,
}) => {
  const api = useApi();
  const { isLoaded, isSignedIn } = useAuth();
  const [payments, setPayments] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const fetchPayments = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;

    try {
      const res = await api.get("/api/rent-payment");
      const list = Array.isArray(res.data?.data) ? res.data.data : [];

      setPayments(list);

      const uniqueMonths = [
        ...new Set(
          list
            .map((payment) => Number(payment.month))
            .filter((m) => Number.isFinite(m) && m >= 1 && m <= 12),
        ),
      ].sort((a, b) => a - b);

      onMonthOptionsChange?.(uniqueMonths);
    } catch (error) {
      console.log(error);
    }
  }, [api, isLoaded, isSignedIn, onMonthOptionsChange]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesSearch =
        !query ||
        String(payment.tenantName || "")
          .toLowerCase()
          .includes(query) ||
        String(payment.houseNumber || "")
          .toLowerCase()
          .includes(query) ||
        String(payment.city || "")
          .toLowerCase()
          .includes(query) ||
        String(payment.phone || "")
          .toLowerCase()
          .includes(query);

      const matchesMonth =
        !month || String(payment.month ?? "") === String(month);

      const matchesStatus = !status || payment.status === status;

      return matchesSearch && matchesMonth && matchesStatus;
    });
  }, [payments, search, month, status]);

  const getStatusBadge = (status) => {
    switch (status) {
      case "Paid":
        return (
          <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 font-medium">
            ✅ Paid
          </span>
        );

      case "Pending":
        return (
          <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 font-medium">
            🟡 Pending
          </span>
        );

      case "Partial":
        return (
          <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 font-medium">
            🟠 Partial
          </span>
        );

      case "Overdue":
        return (
          <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 font-medium animate-pulse">
            🔴 Overdue
          </span>
        );

      default:
        return (
          <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 font-medium">
            {status}
          </span>
        );
    }
  };
  const handlePayment = (payment) => {
    setSelectedPayment(payment);
    setOpenDialog(true);
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6 mt-4 sm:mt-6">
      <SummaryCards payments={filteredPayments} />
      <div className="flex flex-wrap justify-between items-center gap-2 mb-4 pt-5 pb-2">
        <h2 className="text-xl sm:text-2xl font-bold">Rent Payment Status</h2>
        <p className="text-sm text-gray-500">Current Month Collection</p>
      </div>

      {/* Mobile View (390px friendly cards — tap row to expand details + Collect Payment) */}
      <div className="space-y-3 md:hidden">
        {filteredPayments.length > 0 ? (
          filteredPayments.map((payment) => {
            const isExpanded = expandedId === payment._id;
            const isPaid = payment.status === "Paid";
            return (
              <div
                key={payment._id}
                onClick={() =>
                  setExpandedId(isExpanded ? null : payment._id)
                }
                className={`rounded-xl border p-4 shadow-sm transition cursor-pointer ${
                  isExpanded
                    ? "border-blue-400 bg-blue-50/40"
                    : "border-gray-200 bg-white"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">
                      {payment.tenantName}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      Property {payment.houseNumber} · {payment.city || "-"}
                    </p>
                  </div>
                  <div className="shrink-0 text-xs">
                    {getStatusBadge(payment.status)}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-3 text-center text-xs">
                  <div className="rounded-lg bg-gray-50 p-2">
                    <p className="text-gray-500">Rent</p>
                    <p className="font-semibold">₹{payment.rentAmount}</p>
                  </div>
                  <div className="rounded-lg bg-green-50 p-2">
                    <p className="text-gray-500">Paid</p>
                    <p className="font-semibold text-green-700">
                      ₹{payment.paidAmount}
                    </p>
                  </div>
                  <div className="rounded-lg bg-red-50 p-2">
                    <p className="text-gray-500">Due</p>
                    <p className="font-semibold text-red-600">
                      ₹{payment.dueAmount}
                    </p>
                  </div>
                </div>

                {isExpanded && (
                  <div
                    className="mt-3 pt-3 border-t border-gray-200 space-y-2 text-xs text-gray-700"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex justify-between">
                      <span className="text-gray-500">Month</span>
                      <span className="font-medium">
                        {payment.monthLabel || `${payment.month}/${payment.year}`}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">EB Number</span>
                      <span className="font-medium">
                        {payment.ebNumber || "-"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Last Method</span>
                      <span className="font-medium">
                        {payment.paymentMethod || "-"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Last Payment Date</span>
                      <span className="font-medium">
                        {payment.paymentDate
                          ? new Date(payment.paymentDate).toLocaleDateString(
                              "en-GB",
                            )
                          : "-"}
                      </span>
                    </div>
                  </div>
                )}

                <div
                  className="mt-3 flex flex-wrap gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  {!isPaid && (
                    <button
                      type="button"
                      onClick={() => handlePayment(payment)}
                      className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold text-white ${
                        payment.status === "Partial"
                          ? "bg-orange-500 hover:bg-orange-600"
                          : "bg-blue-600 hover:bg-blue-700"
                      }`}
                    >
                      {payment.status === "Partial"
                        ? "Collect Payment / Balance"
                        : "Collect Payment"}
                    </button>
                  )}
                  {(isPaid || Number(payment.paidAmount) > 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPayment(payment);
                        setReceipt(payment);
                      }}
                      className="flex-1 rounded-lg bg-green-600 hover:bg-green-700 px-3 py-2 text-sm font-semibold text-white"
                    >
                      Bill / Receipt
                    </button>
                  )}
                </div>
                {!isExpanded && !isPaid && (
                  <p className="mt-2 text-[11px] text-center text-gray-400">
                    Tap card for payment details
                  </p>
                )}
              </div>
            );
          })
        ) : (
          <div className="rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            No Records Found
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block w-full overflow-x-auto">
        <table className="w-full">
          <thead className="border-b bg-gray-100">
            <tr>
              <th className="p-3 text-left">Tenant</th>
              <th className="p-3 text-left">Property</th>
              <th className="p-3 text-left">Area</th>
              <th className="p-3 text-center">Rent</th>
              <th className="p-3 text-center">Paid</th>
              <th className="p-3 text-center">Due</th>
              <th className="p-3 text-center">Status</th>
              <th className="p-3 text-center">Payment</th>
            </tr>
          </thead>

          <tbody>
            {filteredPayments.length > 0 ? (
              filteredPayments.map((payment) => (
                <tr
                  key={payment._id}
                  className="border-b hover:bg-blue-50 transition duration-200"
                >
                  <td className="p-3">{payment.tenantName}</td>
                  <td className="p-3">{payment.houseNumber}</td>
                  <td className="p-3">{payment.city}</td>
                  <td className="p-3 text-center">₹ {payment.rentAmount}</td>
                  <td className="p-3 text-center text-green-600 font-semibold">
                    ₹ {payment.paidAmount}
                  </td>
                  <td className="p-3 text-center text-red-500 font-semibold">
                    ₹ {payment.dueAmount}
                  </td>
                  <td className="p-3 text-center">
                    {getStatusBadge(payment.status)}
                  </td>
                  <td className="p-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <PaymentButton
                        payment={payment}
                        onCollect={handlePayment}
                        onReceipt={(p) => {
                          setSelectedPayment(p);
                          setReceipt(p);
                        }}
                      />
                      {payment.status === "Partial" && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPayment(payment);
                            setReceipt(payment);
                          }}
                          className="bg-green-600 hover:bg-green-700 text-white px-2.5 py-2 rounded-lg text-xs"
                          title="View Bill Copy / Receipt"
                        >
                          Bill
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="text-center p-8">
                  No Records Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <PaymentDialog
        open={openDialog}
        payment={selectedPayment}
        defaultBusinessType="Residential"
        onClose={() => setOpenDialog(false)}
        onSuccess={(paymentData) => {
          fetchPayments();
          setReceipt(paymentData);
        }}
      />
      <ReceiptDialog
        open={Boolean(receipt)}
        payment={receipt}
        tenant={selectedPayment || receipt}
        house={selectedPayment || receipt}
        onClose={() => {
          setReceipt(null);
          setSelectedPayment(null);
        }}
      />
    </div>
  );
};

export default PaymentTable;

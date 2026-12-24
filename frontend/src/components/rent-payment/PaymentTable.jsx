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
    <div className="bg-white rounded-2xl shadow-md p-6 mt-6">
      <SummaryCards payments={filteredPayments} />
      <div className="flex justify-between items-center mb-5 py-5">
        <h2 className="text-2xl font-bold">Rent Payment Status</h2>

        <p className="text-gray-500">Current Month Collection</p>
      </div>
      <div className="w-full overflow-x-auto">
        <table className="w-full">
          <thead className="border-b bg-gray-100">
            <tr>
              <th className="p-3 text-left">Tenant</th>
              <th className="p-3 text-left">House</th>
              <th className="p-3 text-left">Area</th>
              <th className="p-3 text-left">Rent</th>
              <th className="p-3 text-left">Paid</th>
              <th className="p-3 text-left">Due</th>
              <th className="p-3 text-left">Status</th>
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
                  <PaymentButton
                    payment={payment}
                    onCollect={handlePayment}
                    onReceipt={(payment) => {
                      setSelectedPayment(payment);
                      setReceipt(payment);
                    }}
                  />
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

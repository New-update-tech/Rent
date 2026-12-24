import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import ReceiptDialog from "../payment/ReceiptDialog";
import useApi from "../../hook/useApi";

const PaymentHistoryTable = () => {
  const api = useApi();
  const { isLoaded, isSignedIn } = useAuth();
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("");
  const [method, setMethod] = useState("");
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [openReceipt, setOpenReceipt] = useState(false);
  const [receiptAction, setReceiptAction] = useState(null);

  const fetchHistory = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;

    try {
      const res = await api.get("/api/payment-history", {
        params: {
          search,
          month,
          paymentMethod: method,
        },
      });

      setPayments(res.data.data || []);
    } catch (err) {
      console.log(err);
    }
  }, [api, isLoaded, isSignedIn, search, month, method]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const openReceiptWithAction = (payment, action = null) => {
    setSelectedPayment(payment);
    setReceiptAction(action);
    setOpenReceipt(true);
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6">📜 Payment History</h2>

      <div className="flex flex-wrap gap-4 mb-6">
        <input
          type="text"
          placeholder="🔍 Search Tenant..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg px-4 py-2 w-64"
        />

        <select
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="border rounded-lg px-4 py-2"
        >
          <option value="">All Months</option>
          <option value="1">January</option>
          <option value="2">February</option>
          <option value="3">March</option>
          <option value="4">April</option>
          <option value="5">May</option>
          <option value="6">June</option>
          <option value="7">July</option>
          <option value="8">August</option>
          <option value="9">September</option>
          <option value="10">October</option>
          <option value="11">November</option>
          <option value="12">December</option>
        </select>

        <select
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          className="border rounded-lg px-4 py-2"
        >
          <option value="">All Methods</option>
          <option value="Cash">Cash</option>
          <option value="UPI">UPI</option>
          <option value="Bank Transfer">Bank Transfer</option>
          <option value="Cheque">Cheque</option>
        </select>

        <button
          onClick={() => {
            setSearch("");
            setMonth("");
            setMethod("");
          }}
          className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
        >
          🔄 Reset
        </button>
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full">
        <thead className="bg-gray-100 border-b">
          <tr>
            <th className="p-3 text-left">Tenant</th>
            <th className="p-3 text-left">House</th>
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
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg"
                    >
                      👁
                    </button>

                    <button
                      type="button"
                      title="Download PDF"
                      onClick={() => openReceiptWithAction(payment, "download")}
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg"
                    >
                      📄
                    </button>

                    <button
                      type="button"
                      title="Print receipt"
                      onClick={() => openReceiptWithAction(payment, "print")}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg"
                    >
                      🖨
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

      <ReceiptDialog
        payment={selectedPayment}
        tenant={selectedPayment?.tenantId}
        house={selectedPayment?.houseId}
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

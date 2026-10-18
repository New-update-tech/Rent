import React, { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { getCommercialRentPayments } from "../../services/commercialRentPaymentService";
import { exportCommercialPaymentsExcel } from "../../utils/exportCommercialPaymentsExcel";
import { exportCommercialPaymentsPDF } from "../../utils/exportCommercialPaymentsPDF";
import useApi from "../../hook/useApi.js";

const CommercialPaymentHistory = () => {
  const api = useApi();
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [property, setProperty] = useState("");

  const fetchPayments = async () => {
    try {
      const { data } = await getCommercialRentPayments(api, {
        search,
        status,
        month,
        year,
        property,
      });
      setPayments(data.payments);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [search, status, month, year, property]);

  return (
    <div className="p-6">
      <PageHeader
        title="Payment History"
        subtitle="View all commercial rent payments"
        breadcrumbItems={[
          {
            label: "Commercial",
            path: "/commercial/dashboard",
          },
          {
            label: "Payment History",
          },
        ]}
      />

      <div className="bg-white rounded-xl shadow mt-6 overflow-auto">
        <div className="bg-white rounded-xl shadow p-5 mb-6">
          <div className="grid md:grid-cols-5 gap-4">
            <input
              type="text"
              placeholder="Search Company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border rounded-lg p-3"
            />

            <input
              type="text"
              placeholder="Property"
              value={property}
              onChange={(e) => setProperty(e.target.value)}
              className="border rounded-lg p-3"
            />

            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="border rounded-lg p-3"
            >
              <option value="">All Months</option>

              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {new Date(0, i).toLocaleString("default", {
                    month: "long",
                  })}
                </option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="border rounded-lg p-3"
            />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="border rounded-lg p-3"
            >
              <option value="">All Status</option>

              <option value="Paid">Paid</option>

              <option value="Partial">Partial</option>

              <option value="Pending">Pending</option>
            </select>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={() => {
                setSearch("");
                setProperty("");
                setMonth("");
                setYear("");
                setStatus("");
              }}
              className="bg-gray-500 hover:bg-gray-600 text-white px-5 py-2 rounded-lg"
            >
              🔄 Reset
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-3 mb-4">
          <button
            onClick={() => exportCommercialPaymentsExcel(payments)}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg"
          >
            📊 Export Excel
          </button>

          <button
            onClick={() => exportCommercialPaymentsPDF(payments)}
            className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg"
          >
            📄 Export PDF
          </button>
        </div>
        <table className="w-full">
          <thead className="bg-orange-500 text-white">
            <tr>
              <th className="p-3">Receipt</th>

              <th className="p-3">Company</th>

              <th className="p-3">Property</th>

              <th className="p-3">Date</th>

              <th className="p-3">Amount</th>

              <th className="p-3">Status</th>

              <th className="p-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {payments.map((payment) => (
              <tr key={payment._id} className="border-b">
                <td className="p-3">{payment.receiptNumber}</td>

                <td className="p-3">{payment.companyId?.companyName}</td>

                <td className="p-3">{payment.propertyId?.propertyName}</td>

                <td className="p-3">
                  {new Date(payment.paymentDate).toLocaleDateString()}
                </td>

                <td className="p-3">₹{payment.paidAmount}</td>

                <td className="p-3">
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full">
                    {payment.status}
                  </span>
                </td>

                <td className="p-3 flex gap-2">
                  <button className="text-blue-600">👁</button>

                  <button className="text-green-600">📄</button>

                  <button className="text-purple-600">🖨</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CommercialPaymentHistory;

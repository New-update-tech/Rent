import React from "react";

const RecentCommercialPayments = ({ payments }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mt-8">
      <h2 className="text-2xl font-bold text-orange-600 mb-5">
        🧾 Recent Payments
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-orange-100">
              <th className="p-3 text-left">Company</th>
              <th className="p-3 text-left">Property</th>
              <th className="p-3 text-center">Amount</th>
              <th className="p-3 text-center">Date</th>
              <th className="p-3 text-center">Status</th>
            </tr>
          </thead>

          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center py-8 text-gray-500">
                  No recent payments
                </td>
              </tr>
            ) : (
              payments.map((payment) => (
                <tr key={payment._id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{payment.companyId?.companyName}</td>

                  <td className="p-3">{payment.propertyId?.propertyName}</td>

                  <td className="p-3 text-center font-semibold">
                    ₹{payment.paidAmount?.toLocaleString()}
                  </td>

                  <td className="p-3 text-center">
                    {payment.paymentDate
                      ? new Date(payment.paymentDate).toLocaleDateString()
                      : "-"}
                  </td>

                  <td className="p-3 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-white text-sm ${
                        payment.status === "Paid"
                          ? "bg-green-600"
                          : payment.status === "Partial"
                            ? "bg-yellow-500"
                            : payment.status === "Overdue"
                              ? "bg-red-600"
                              : "bg-gray-500"
                      }`}
                    >
                      {payment.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentCommercialPayments;

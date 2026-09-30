const RecentPaymentTable = ({ payments = [] }) => {
  return (
    <div className="bg-white rounded-xl shadow mt-8 overflow-hidden">
      <div className="p-5 border-b">
        <h2 className="text-xl font-semibold">Recent Payments</h2>
      </div>

      <table className="w-full">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-3 text-left">Company</th>
            <th className="p-3 text-center">Month</th>
            <th className="p-3 text-center">Rent</th>
            <th className="p-3 text-center">Paid</th>
            <th className="p-3 text-center">Balance</th>
            <th className="p-3 text-center">Status</th>
          </tr>
        </thead>

        <tbody>
          {payments.length === 0 ? (
            <tr>
              <td colSpan="6" className="text-center py-8 text-gray-500">
                No payment records available
              </td>
            </tr>
          ) : (
            payments.map((payment) => (
              <tr key={payment._id} className="border-t hover:bg-gray-50">
                <td className="p-3">{payment.companyName}</td>

                <td className="p-3 text-center">
                  {payment.month}/{payment.year}
                </td>

                <td className="p-3 text-center">₹{payment.monthlyRent}</td>

                <td className="p-3 text-center">₹{payment.paidAmount}</td>

                <td className="p-3 text-center">₹{payment.balanceAmount}</td>

                <td className="p-3 text-center">
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      payment.status === "Paid"
                        ? "bg-green-100 text-green-700"
                        : payment.status === "Partial"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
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
  );
};

export default RecentPaymentTable;

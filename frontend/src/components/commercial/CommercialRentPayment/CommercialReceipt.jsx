import React from "react";

const CommercialReceipt = React.forwardRef(({ payment }, ref) => {
  if (!payment) return null;

  return (
    <div ref={ref} className="bg-white p-8 max-w-3xl mx-auto text-gray-800">
      {/* Header */}
      <div className="text-center border-b pb-5">
        <h1 className="text-3xl font-bold text-orange-600">RENT RECEIPT</h1>

        <p className="text-gray-500">Commercial Property Management</p>
      </div>

      {/* Company Details */}

      <div className="grid grid-cols-2 gap-6 mt-8">
        <div>
          <h2 className="font-bold text-lg mb-3">Company Details</h2>

          <p>
            <strong>Company :</strong> {payment.companyName}
          </p>

          <p>
            <strong>Business :</strong> {payment.businessType}
          </p>

          <p>
            <strong>Property :</strong> {payment.propertyId?.propertyName}
          </p>
        </div>

        <div>
          <h2 className="font-bold text-lg mb-3">Receipt Details</h2>

          <p>
            <strong>Receipt No :</strong> {payment.receiptNumber}
          </p>

          <p>
            <strong>Date :</strong>{" "}
            {new Date(payment.paymentDate).toLocaleDateString()}
          </p>

          <p>
            <strong>Status :</strong> {payment.status}
          </p>
        </div>
      </div>

      {/* Payment */}

      <div className="mt-8">
        <table className="w-full border">
          <thead className="bg-orange-500 text-white">
            <tr>
              <th className="p-3">Description</th>

              <th className="p-3">Amount</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td className="border p-3">Monthly Rent</td>

              <td className="border p-3">
                ₹{payment.monthlyRent.toLocaleString()}
              </td>
            </tr>

            <tr>
              <td className="border p-3">Paid Amount</td>

              <td className="border p-3">
                ₹{payment.paidAmount.toLocaleString()}
              </td>
            </tr>

            <tr>
              <td className="border p-3">Balance</td>

              <td className="border p-3">
                ₹{payment.balanceAmount.toLocaleString()}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Footer */}

      <div className="mt-12 flex justify-between">
        <div>
          <p>
            Payment Method :<strong> {payment.paymentMethod}</strong>
          </p>
        </div>

        <div className="text-center">
          <p>Authorized Signature</p>

          <div className="border-t w-40 mt-10"></div>
        </div>
      </div>
    </div>
  );
});

export default CommercialReceipt;

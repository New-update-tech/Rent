import React from "react";
import CommercialPaymentRow from "./CommercialPaymentRow";

const CommercialPaymentTable = ({
  payments = [],
  onCollect,
  onReceipt,
  onHistory,
}) => {
  return (
    <div className="bg-white rounded-xl shadow mt-6 overflow-x-auto">
      <table className="w-full">
        <thead className="bg-orange-500 text-white">
          <tr>
            <th className="p-3">Company</th>
            <th className="p-3">Property</th>
            <th className="p-3">Month</th>
            <th className="p-3">Rent</th>
            <th className="p-3">Paid</th>
            <th className="p-3">Balance</th>
            <th className="p-3">Status</th>
            <th className="p-3">Action</th>
          </tr>
        </thead>

        <tbody>
          {payments.length === 0 ? (
            <tr>
              <td colSpan="8" className="text-center p-10 text-gray-500">
                No payment records found.
              </td>
            </tr>
          ) : (
            payments.map((payment) => (
              <CommercialPaymentRow
                key={payment._id}
                payment={payment}
                onCollect={onCollect}
                onReceipt={onReceipt}
                onHistory={onHistory}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default CommercialPaymentTable;

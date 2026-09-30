import React from "react";
import { useNavigate } from "react-router-dom";
import CommercialPaymentStatus from "./CommercialPaymentStatus";

const CommercialPaymentRow = ({ payment, onCollect, onReceipt }) => {
  const navigate = useNavigate();

  const businessTenantId =
    payment.businessTenant?._id || payment.businessTenant;

  return (
    <tr className="border-b hover:bg-gray-50">
      {/* Company */}
      <td className="p-3">{payment.companyName || "-"}</td>

      {/* Property */}
      <td className="p-3">{payment.propertyId?.propertyName || "-"}</td>

      {/* Month */}
      <td className="p-3">
        {payment.month}/{payment.year}
      </td>

      {/* Rent */}
      <td className="p-3">₹{(payment.monthlyRent || 0).toLocaleString()}</td>

      {/* Paid */}
      <td className="p-3">₹{(payment.paidAmount || 0).toLocaleString()}</td>

      {/* Balance */}
      <td className="p-3">₹{(payment.balanceAmount || 0).toLocaleString()}</td>

      {/* Status */}
      <td className="p-3">
        <CommercialPaymentStatus status={payment.status} />
      </td>

      {/* Actions */}
      <td className="p-3">
        <div className="flex gap-2 flex-wrap">
          {/* Collect / Receipt */}
          {payment.status === "Paid" ? (
            <button
              onClick={() => onReceipt?.(payment)}
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg"
            >
              🧾 Receipt
            </button>
          ) : (
            <button
              onClick={() => onCollect?.(payment)}
              className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-2 rounded-lg"
            >
              💰 {payment.status === "Partial" ? "Collect Balance" : "Collect"}
            </button>
          )}

          {/* History */}
          <button
            onClick={() =>
              navigate(`/commercial/payment-history/${businessTenantId}`)
            }
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg"
          >
            📜 History
          </button>
        </div>
      </td>
    </tr>
  );
};

export default CommercialPaymentRow;

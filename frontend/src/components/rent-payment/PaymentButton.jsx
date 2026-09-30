import React from "react";

const PaymentButton = ({ payment, onCollect, onReceipt }) => {
  // Paid
  if (payment.status === "Paid") {
    return (
      <button
        onClick={() => onReceipt(payment)}
        className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm"
      >
        🧾 Receipt
      </button>
    );
  }

  // Partial
  if (payment.status === "Partial") {
    return (
      <button
        onClick={() => onCollect(payment)}
        className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-2 rounded-lg text-sm"
      >
        💰 Collect Balance
      </button>
    );
  }

  // Pending / Overdue
  return (
    <button
      onClick={() => onCollect(payment)}
      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm"
    >
      💰 Collect
    </button>
  );
};

export default PaymentButton;

import React, { useState, useEffect } from "react";
import { FiX } from "react-icons/fi";
import axios from "axios";

const PaymentDialog = ({ open, payment, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    amount: "",
    paymentMethod: "Cash",
    paymentDate: "",
    remarks: "",
  });

  useEffect(() => {
    if (payment) {
      setFormData({
        amount: payment.dueAmount || payment.rentAmount || "",
        paymentMethod: "Cash",
        paymentDate: new Date().toISOString().split("T")[0],
        remarks: "",
      });
    }
  }, [payment]);

  if (!open || !payment) return null;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    try {
      const res = await axios.post(
        "https://rentapp-api-vxdq.onrender.com/api/rent-payment/receive",
        {
          allocationId: payment.allocationId,
          amount: Number(formData.amount),
          paymentMethod: formData.paymentMethod,
          paymentDate: formData.paymentDate,
          remarks: formData.remarks,
        },
      );

      alert(res.data.message);

      onSuccess(); // Refresh payment table
      onClose(); // Close dialog
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Failed to receive payment.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl">
        {/* Header */}
        <div className="flex justify-between items-center border-b p-5">
          <h2 className="text-xl font-bold">💰 Receive Rent Payment</h2>

          <button onClick={onClose}>
            <FiX size={22} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div>
            <label className="font-medium text-gray-600">Tenant</label>

            <input
              value={payment.tenantName}
              disabled
              className="w-full mt-1 border rounded-lg p-3 bg-gray-100"
            />
          </div>

          <div>
            <label className="font-medium text-gray-600">House</label>

            <input
              value={payment.houseNumber}
              disabled
              className="w-full mt-1 border rounded-lg p-3 bg-gray-100"
            />
          </div>

          <div>
            <label className="font-medium text-gray-600">Monthly Rent</label>

            <input
              value={payment.rentAmount}
              disabled
              className="w-full mt-1 border rounded-lg p-3 bg-gray-100"
            />
          </div>

          <div>
            <label className="font-medium text-gray-600">Amount Received</label>

            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              className="w-full mt-1 border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="font-medium text-gray-600">Payment Date</label>

            <input
              type="date"
              name="paymentDate"
              value={formData.paymentDate}
              onChange={handleChange}
              className="w-full mt-1 border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="font-medium text-gray-600">Payment Method</label>

            <select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleChange}
              className="w-full mt-1 border rounded-lg p-3"
            >
              <option>Cash</option>
              <option>UPI</option>
              <option>Bank Transfer</option>
              <option>Cheque</option>
            </select>
          </div>

          <div>
            <label className="font-medium text-gray-600">Remarks</label>

            <textarea
              rows={3}
              name="remarks"
              value={formData.remarks}
              onChange={handleChange}
              className="w-full mt-1 border rounded-lg p-3"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t p-5">
          <button onClick={onClose} className="px-5 py-2 rounded-lg border">
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            Save Payment
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentDialog;

import React, { useState } from "react";

const CommercialPaymentForm = ({ payment, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    amount: payment.balanceAmount,
    paymentMethod: "Cash",
    paymentDate: new Date().toISOString().split("T")[0],
    remarks: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    onSave({
      paymentId: payment._id,
      ...formData,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="font-medium">Amount</label>

        <input
          type="number"
          name="amount"
          value={formData.amount}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
          required
        />
      </div>

      <div>
        <label className="font-medium">Payment Method</label>

        <select
          name="paymentMethod"
          value={formData.paymentMethod}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
        >
          <option>Cash</option>
          <option>UPI</option>
          <option>Bank Transfer</option>
          <option>Cheque</option>
        </select>
      </div>

      <div>
        <label className="font-medium">Payment Date</label>

        <input
          type="date"
          name="paymentDate"
          value={formData.paymentDate}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
        />
      </div>

      <div>
        <label className="font-medium">Remarks</label>

        <textarea
          rows="3"
          name="remarks"
          value={formData.remarks}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
        />
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="border px-5 py-2 rounded-lg"
        >
          Cancel
        </button>

        <button className="bg-orange-500 text-white px-5 py-2 rounded-lg">
          Save Payment
        </button>
      </div>
    </form>
  );
};

export default CommercialPaymentForm;

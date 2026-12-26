import React, { useState, useEffect } from "react";
import axios from "axios";
import useApi from "../../hook/useApi";

const ResidentialPaymentForm = ({ payment, onClose, onSuccess }) => {
  const api = useApi();
  const [formData, setFormData] = useState({
    amount: "",
    paymentMethod: "Cash",
    paymentDate: "",
    remarks: "",
  });

  const [submitting, setSubmitting] = useState(false);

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

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    if (submitting) return;
    try {
      setSubmitting(true);
      const res = await api.post("/api/rent-payment/receive", {
        allocationId: payment.allocationId,
        rentPaymentId: payment.rentPaymentId || undefined,
        month: payment.month || undefined,
        year: payment.year || undefined,
        amount: Number(formData.amount),
        paymentMethod: formData.paymentMethod,
        paymentDate: formData.paymentDate,
        remarks: formData.remarks,
      });

      onSuccess?.({
        ...payment,
        ...res.data.data,
      });
      onClose?.();
    } catch (error) {
      console.log(error);

      alert(error.response?.data?.message || "Payment Failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {payment?.monthLabel && (
        <div className="rounded-lg bg-blue-50 border border-blue-200 px-3 py-2 text-sm text-blue-800">
          Billing Period: <strong>{payment.monthLabel}</strong>
          {payment.paidAmount > 0 && (
            <span className="ml-2 text-xs text-blue-700">
              (Paid ₹{Number(payment.paidAmount).toLocaleString("en-IN")} · Due ₹
              {Number(payment.dueAmount ?? 0).toLocaleString("en-IN")})
            </span>
          )}
        </div>
      )}
      <div>
        <label className="font-medium">Tenant</label>

        <input
          value={payment?.tenantName || ""}
          disabled
          className="w-full mt-1 border rounded-lg p-3 bg-gray-100"
        />
      </div>

      <div>
        <label className="font-medium">Property</label>

        <input
          value={payment?.houseNumber || ""}
          disabled
          className="w-full mt-1 border rounded-lg p-3 bg-gray-100"
        />
      </div>

      <div>
        <label className="font-medium">Monthly Rent</label>

        <input
          value={payment?.rentAmount || ""}
          disabled
          className="w-full mt-1 border rounded-lg p-3 bg-gray-100"
        />
      </div>

      <div>
        <label className="font-medium">Amount Received</label>

        <input
          type="number"
          name="amount"
          value={formData.amount}
          onChange={handleChange}
          className="w-full mt-1 border rounded-lg p-3"
        />
      </div>

      <div>
        <label className="font-medium">Payment Date</label>

        <input
          type="date"
          name="paymentDate"
          value={formData.paymentDate}
          onChange={handleChange}
          className="w-full mt-1 border rounded-lg p-3"
        />
      </div>

      <div>
        <label className="font-medium">Payment Method</label>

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
        <label className="font-medium">Remarks</label>

        <textarea
          rows={3}
          name="remarks"
          value={formData.remarks}
          onChange={handleChange}
          className="w-full mt-1 border rounded-lg p-3"
        />
      </div>

      <div className="flex flex-wrap justify-end gap-3 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2 border rounded-lg"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={submitting}
          onClick={handleSubmit}
          className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Save Payment"}
        </button>
      </div>
    </div>
  );
};

export default ResidentialPaymentForm;

import { useState } from "react";
import { receiveCommercialRent } from "../../../services/commercialRentPaymentService";
import toast from "react-hot-toast";

const CommercialPaymentDialog = ({ payment, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    paidAmount: payment.balanceAmount,
    paymentMethod: "Cash",
    transactionId: "",
    remarks: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const { data } = await receiveCommercialPayment(payment._id, formData);

      toast.success(data.message);

      onSuccess();

      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || "Payment failed");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl w-full max-w-2xl p-6">
        <h2 className="text-2xl font-bold mb-6">Receive Commercial Rent</h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-5">
            <Input label="Company" value={payment.companyName} readOnly />

            <Input
              label="Month"
              value={`${payment.month}/${payment.year}`}
              readOnly
            />

            <Input label="Monthly Rent" value={payment.monthlyRent} readOnly />

            <Input
              label="Maintenance"
              value={payment.maintenanceCharge}
              readOnly
            />

            <Input label="GST" value={payment.gstAmount} readOnly />

            <Input label="Total" value={payment.totalAmount} readOnly />

            <Input label="Balance" value={payment.balanceAmount} readOnly />

            <Input
              label="Amount Received"
              name="paidAmount"
              value={formData.paidAmount}
              onChange={handleChange}
            />
          </div>

          <div>
            <label>Payment Method</label>

            <select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            >
              <option>Cash</option>

              <option>UPI</option>

              <option>Cheque</option>

              <option>Bank Transfer</option>

              <option>Card</option>
            </select>
          </div>

          <Input
            label="Transaction ID"
            name="transactionId"
            value={formData.transactionId}
            onChange={handleChange}
          />

          <textarea
            rows={4}
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
            placeholder="Remarks..."
          />

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-lg bg-gray-300"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-6 py-3 rounded-lg bg-blue-600 text-white"
            >
              Receive Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Input = ({ label, ...props }) => (
  <div>
    <label className="block mb-2">{label}</label>

    <input {...props} className="w-full border rounded-lg p-3" />
  </div>
);

export default CommercialPaymentDialog;

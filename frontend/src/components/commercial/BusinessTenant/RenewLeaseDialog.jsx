import React, { useState } from "react";
import { renewLease } from "../../../services/businessTenantService";
import toast from "react-hot-toast";

const RenewLeaseDialog = ({ tenant, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    leaseStartDate: "",
    leaseEndDate: "",
    monthlyRent: tenant.monthlyRent,
    securityDeposit: tenant.securityDeposit,
    rentDueDay: tenant.rentDueDay,
    notes: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const { data } = await renewLease(tenant._id, formData);

      if (data.success) {
        toast.success("Lease Renewed Successfully");
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.log(error);
      toast.error("Lease Renewal Failed");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-xl p-6">
        <h2 className="text-2xl font-bold text-orange-600 mb-6">
          🔄 Renew Lease
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="date"
            name="leaseStartDate"
            value={formData.leaseStartDate}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          />

          <input
            type="date"
            name="leaseEndDate"
            value={formData.leaseEndDate}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          />

          <input
            type="number"
            name="monthlyRent"
            value={formData.monthlyRent}
            onChange={handleChange}
            placeholder="Monthly Rent"
            className="w-full border rounded-lg p-3"
          />

          <input
            type="number"
            name="securityDeposit"
            value={formData.securityDeposit}
            onChange={handleChange}
            placeholder="Security Deposit"
            className="w-full border rounded-lg p-3"
          />

          <input
            type="number"
            name="rentDueDay"
            value={formData.rentDueDay}
            onChange={handleChange}
            placeholder="Rent Due Day"
            className="w-full border rounded-lg p-3"
          />

          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Renewal Notes"
            className="w-full border rounded-lg p-3"
          />

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 border rounded-lg"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg"
            >
              Renew Lease
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RenewLeaseDialog;

import React from "react";
import { X } from "lucide-react";

import { useBusiness } from "../../context/BusinessContext";

import ResidentialPaymentForm from "../tenant-details/ResidentialPaymentForm";
import CommercialPaymentForm from "../commercial/CommercialPaymentForm";
import HotelPaymentForm from "../hotel/HotelPaymentForm";

const PaymentDialog = ({ open, onClose, payment, onSuccess }) => {
  const { businessType } = useBusiness();

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl">
        {/* Header */}

        <div className="flex justify-between items-center border-b p-5">
          <h2 className="text-xl font-bold">Receive Payment</h2>

          <button onClick={onClose}>
            <X />
          </button>
        </div>

        {/* Dynamic Form */}

        <div className="p-6">
          {businessType === "Residential" && (
            <ResidentialPaymentForm
              payment={payment}
              onClose={onClose}
              onSuccess={onSuccess}
            />
          )}

          {businessType === "Commercial" && (
            <CommercialPaymentForm
              payment={payment}
              onClose={onClose}
              onSuccess={onSuccess}
            />
          )}

          {businessType === "Hotel" && (
            <HotelPaymentForm
              payment={payment}
              onClose={onClose}
              onSuccess={onSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentDialog;

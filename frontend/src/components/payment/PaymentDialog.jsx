import React from "react";
import { X } from "lucide-react";

import { useBusiness } from "../../context/BusinessContext";

import ResidentialPaymentForm from "../tenant-details/ResidentialPaymentForm";
import CommercialPaymentForm from "../commercial/CommercialPaymentForm";
import HotelPaymentForm from "../hotel/HotelPaymentForm";

const PaymentDialog = ({
  open,
  onClose,
  payment,
  onSuccess,
  defaultBusinessType = "",
}) => {
  const { businessType } = useBusiness();

  if (!open) return null;

  const activeType =
    defaultBusinessType ||
    (businessType === "Commercial" || businessType === "Hotel"
      ? businessType
      : "Residential");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="my-auto flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b p-4 sm:p-5">
          <h2 className="text-xl font-bold">Receive Payment</h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment dialog"
            className="rounded-lg p-2 transition hover:bg-gray-100"
          >
            <X size={22} />
          </button>
        </div>

        {/* Scrollable form content */}
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6">
          {activeType === "Commercial" ? (
            <CommercialPaymentForm
              payment={payment}
              onClose={onClose}
              onSuccess={onSuccess}
            />
          ) : activeType === "Hotel" ? (
            <HotelPaymentForm
              payment={payment}
              onClose={onClose}
              onSuccess={onSuccess}
            />
          ) : (
            <ResidentialPaymentForm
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

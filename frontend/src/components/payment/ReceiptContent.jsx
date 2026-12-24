import React, { forwardRef } from "react";

const ReceiptContent = forwardRef(
  ({ payment, tenant, house, receiptNumber }, ref) => {
    const rentAmount =
      payment.rentAmount ??
      payment.rentPaymentId?.rentAmount ??
      payment.allocationId?.rentAmount ??
      payment.amount ??
      0;
    const paidAmount = payment.paidAmount ?? payment.amount ?? 0;
    const dueAmount =
      payment.dueAmount ?? payment.rentPaymentId?.dueAmount ?? 0;
    const status = payment.status ?? payment.rentPaymentId?.status ?? "Paid";
    const formattedDate = payment.paymentDate
      ? new Date(payment.paymentDate).toLocaleDateString("en-GB")
      : "-";

    return (
      <div ref={ref} className="p-6 overflow-y-auto flex-1">
        <div className="text-center border-b pb-5">
          <img
            src="/logo.png"
            alt="Company Logo"
            className="w-12 h-12 mx-auto mb-3 object-contain"
          />

          <h1 className="text-xl font-bold text-blue-700">
            ANITHA RENT MANAGEMENT
          </h1>

          <p className="text-gray-500">Alangulam, Tamil Nadu</p>

          <p className="text-gray-500 text-sm">📞 +91 XXXXX XXXXX</p>

          <h2 className="text-xl font-semibold mt-4">
            🧾 RENT PAYMENT RECEIPT
          </h2>
        </div>

        <div className="flex justify-between mt-4">
          <span className="font-medium">Receipt No</span>

          <span className="font-bold text-blue-700">{receiptNumber}</span>
        </div>

        <div className="mt-4 space-y-4">
          {/* Tenant Information */}
          <div className="border rounded-xl p-4">
            <h3 className="font-bold text-base text-blue-700 mb-3">
              👤 Tenant Information
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-gray-500 text-sm">Tenant Name</p>
                <p className="font-semibold">{tenant?.tenantName}</p>
              </div>

              <div>
                <p className="text-gray-500 text-sm">Phone</p>
                <p className="font-semibold">{tenant?.phone || "-"}</p>
              </div>
            </div>
          </div>

          {/* Property Information */}
          <div className="border rounded-xl p-3">
            <h3 className="font-bold text-lg text-blue-700 mb-3">
              🏠 Property Information
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-gray-500 text-sm">House No</p>
                <p className="font-semibold">{house?.houseNumber}</p>
              </div>

              <div>
                <p className="text-gray-500 text-sm">City</p>
                <p className="font-semibold">{house?.city}</p>
              </div>

              <div className="col-span-2">
                <p className="text-gray-500 text-sm">Address</p>
                <p className="font-semibold">{house?.address || "-"}</p>
              </div>
            </div>
          </div>
          <div className="border rounded-xl p-4 mt-5">
            <h3 className="font-bold text-lg text-green-700 mb-4">
              💰 Payment Summary
            </h3>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Monthly Rent</span>
                <b>₹ {rentAmount}</b>
              </div>

              <div className="flex justify-between">
                <span>Paid Amount</span>
                <b className="text-green-600">₹ {paidAmount}</b>
              </div>

              <div className="flex justify-between">
                <span>Due Amount</span>
                <b className="text-red-600">₹ {dueAmount}</b>
              </div>

              <div className="flex justify-between">
                <span>Payment Method</span>
                <b>{payment.paymentMethod || "-"}</b>
              </div>

              <div className="flex justify-between">
                <span>Payment Date</span>
                <b>{formattedDate}</b>
              </div>

              <div className="flex justify-between">
                <span>Status</span>

                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full">
                  {status}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 flex justify-between items-end">
            <div>
              <p className="text-gray-500">Received By</p>

              <h3 className="font-bold">Admin</h3>
            </div>

            <div className="text-center">
              <div className="border-t w-40"></div>

              <p className="text-sm text-gray-500 mt-2">Authorized Signature</p>
            </div>
          </div>
        </div>

        {payment.remarks && (
          <div className="mt-5 bg-gray-100 p-3 rounded-lg">
            <p className="text-gray-500">Remarks</p>

            <p>{payment.remarks}</p>
          </div>
        )}

        <div className="mt-4 border-t pt-4 text-center">
          <h3 className="font-semibold text-blue-700">Thank You!</h3>

          <p className="text-gray-500 text-sm mt-2">
            Thank you for your payment. Please keep this receipt for future
            reference.
          </p>
        </div>
      </div>
    );
  },
);

export default ReceiptContent;

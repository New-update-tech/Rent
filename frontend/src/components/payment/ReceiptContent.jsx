import React, { forwardRef } from "react";

const ReceiptContent = forwardRef(
  ({ payment, tenant, house, receiptNumber, taxRate = 0 }, ref) => {
    const rentAmount = Number(
      payment.rentAmount ??
        payment.rentPaymentId?.rentAmount ??
        payment.allocationId?.rentAmount ??
        payment.amount ??
        0,
    );
    const paidAmount = Number(payment.paidAmount ?? payment.amount ?? 0);
    const dueAmount = Number(
      payment.dueAmount ?? payment.rentPaymentId?.dueAmount ?? 0,
    );
    const effectiveTaxRate = Number(payment.taxRate ?? taxRate ?? 0);
    const taxAmount = Number(((rentAmount * effectiveTaxRate) / 100).toFixed(2));
    const totalAmount = Number((rentAmount + taxAmount).toFixed(2));
    const ebNumber = house?.ebNumber || payment.ebNumber || "-";
    const tenantName = tenant?.tenantName || payment.tenantName || "-";
    const tenantPhone = tenant?.phone || payment.phone || "-";
    const houseNumber = house?.houseNumber || payment.houseNumber || "-";
    const houseCity = house?.city || payment.city || "-";
    const houseAddress = house?.address || payment.address || "-";
    const billingPeriod =
      payment.monthLabel ||
      (payment.month && payment.year ? `${payment.month}/${payment.year}` : "-");
    const status = payment.status ?? payment.rentPaymentId?.status ?? "Paid";
    const formattedDate = payment.paymentDate
      ? new Date(payment.paymentDate).toLocaleDateString("en-GB")
      : "-";

    return (
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div ref={ref} className="bg-white p-4 sm:p-6">
        <div className="text-center border-b pb-4">
          <img
            src="/logo.png"
            alt="Company Logo"
            className="w-12 h-12 mx-auto mb-2 object-contain"
          />

          <h1 className="text-lg sm:text-xl font-bold text-blue-700">
            ANITHA RENT MANAGEMENT
          </h1>

          <p className="text-gray-500 text-sm">Alangulam, Tamil Nadu</p>

          <p className="text-gray-500 text-xs">📞 +91 XXXXX XXXXX</p>

          <h2 className="text-base sm:text-lg font-semibold mt-3">
            RENT BILL COPY / PAYMENT RECEIPT
          </h2>
        </div>

        <div className="flex flex-wrap justify-between gap-2 mt-4 text-sm">
          <span>
            <span className="text-gray-500">Receipt No:</span>{" "}
            <strong className="text-blue-700">{receiptNumber}</strong>
          </span>
          <span>
            <span className="text-gray-500">Billing Month:</span>{" "}
            <strong>{billingPeriod}</strong>
          </span>
        </div>

        <div className="mt-4 space-y-4">
          {/* Tenant Information */}
          <div className="border rounded-xl p-3 sm:p-4">
            <h3 className="font-bold text-sm sm:text-base text-blue-700 mb-2">
              Tenant Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-500 text-xs">Tenant Name</p>
                <p className="font-semibold">{tenantName}</p>
              </div>

              <div>
                <p className="text-gray-500 text-xs">Phone</p>
                <p className="font-semibold">{tenantPhone}</p>
              </div>
            </div>
          </div>

          {/* Property Information */}
          <div className="border rounded-xl p-3 sm:p-4">
            <h3 className="font-bold text-sm sm:text-base text-blue-700 mb-2">
              Property Information
            </h3>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-500 text-xs">Property No</p>
                <p className="font-semibold">{houseNumber}</p>
              </div>

              <div>
                <p className="text-gray-500 text-xs">EB Number</p>
                <p className="font-semibold">{ebNumber}</p>
              </div>

              <div>
                <p className="text-gray-500 text-xs">City</p>
                <p className="font-semibold">{houseCity}</p>
              </div>

              <div className="col-span-2">
                <p className="text-gray-500 text-xs">Address</p>
                <p className="font-semibold">{houseAddress}</p>
              </div>
            </div>
          </div>

          <div className="border rounded-xl p-3 sm:p-4">
            <h3 className="font-bold text-sm sm:text-base text-green-700 mb-3">
              Payment Summary
            </h3>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Monthly Rent</span>
                <b>₹ {rentAmount.toLocaleString("en-IN")}</b>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>
                  GST / Tax{" "}
                  {effectiveTaxRate === 0
                    ? "(0% - TBD)"
                    : `(${effectiveTaxRate}%)`}
                </span>
                <b>₹ {taxAmount.toLocaleString("en-IN")}</b>
              </div>

              <div className="flex justify-between border-t pt-2">
                <span className="font-semibold">Total Amount</span>
                <b>₹ {totalAmount.toLocaleString("en-IN")}</b>
              </div>

              <div className="flex justify-between">
                <span>Paid Amount</span>
                <b className="text-green-600">
                  ₹ {paidAmount.toLocaleString("en-IN")}
                </b>
              </div>

              <div className="flex justify-between">
                <span>Due Amount</span>
                <b className="text-red-600">
                  ₹ {dueAmount.toLocaleString("en-IN")}
                </b>
              </div>

              <div className="flex justify-between">
                <span>Payment Method</span>
                <b>{payment.paymentMethod || "-"}</b>
              </div>

              <div className="flex justify-between">
                <span>Payment Date</span>
                <b>{formattedDate}</b>
              </div>

              <div className="flex justify-between items-center">
                <span>Status</span>

                <span
                  className={`px-3 py-0.5 rounded-full text-xs font-semibold ${
                    status === "Paid"
                      ? "bg-green-100 text-green-700"
                      : status === "Partial"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-red-100 text-red-700"
                  }`}
                >
                  {status}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-between items-end text-sm">
            <div>
              <p className="text-gray-500 text-xs">Received By</p>
              <h3 className="font-bold">Admin</h3>
            </div>

            <div className="text-center">
              <div className="border-t w-32 sm:w-40"></div>
              <p className="text-xs text-gray-500 mt-1">Authorized Signature</p>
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
      </div>
    );
  },
);

export default ReceiptContent;

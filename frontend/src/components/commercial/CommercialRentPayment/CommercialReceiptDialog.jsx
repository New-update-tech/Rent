import React, { useRef } from "react";
import CommercialReceipt from "./CommercialReceipt";
import { downloadCommercialReceipt } from "../../../utils/commercialReceiptPDF";
import { useReactToPrint } from "react-to-print";

const CommercialReceiptDialog = ({ payment, open, onClose }) => {
  const receiptRef = useRef();
  const handlePrint = useReactToPrint({
    contentRef: receiptRef,
    documentTitle: payment?.receiptNumber || "Commercial Receipt",
  });

  if (!open || !payment) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl w-full max-w-4xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Payment Receipt</h2>

          <div className="flex gap-3">
            <button
              onClick={() =>
                downloadCommercialReceipt(receiptRef, payment.receiptNumber)
              }
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
            >
              📄 Download PDF
            </button>

            <button
              onClick={handlePrint}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              🖨️ Print
            </button>

            <button
              onClick={onClose}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
            >
              ❌ Close
            </button>
          </div>
        </div>

        <CommercialReceipt ref={receiptRef} payment={payment} />
      </div>
    </div>
  );
};

export default CommercialReceiptDialog;

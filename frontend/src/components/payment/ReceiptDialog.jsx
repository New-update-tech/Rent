import React, { useCallback, useEffect, useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { useReactToPrint } from "react-to-print";
import ReceiptContent from "./ReceiptContent";

const ReceiptDialog = ({
  payment,
  tenant,
  house,
  open,
  onClose,
  autoAction = null,
  onActionComplete,
}) => {
  const receiptRef = useRef();
  // Safe receipt number
  const receiptNumber = payment
    ? `RCP-${payment.year || ""}${String(payment.month || "").padStart(2, "0")}-${String(
        payment._id || "",
      )
        .slice(-4)
        .toUpperCase()}`
    : "";

  const handlePrint = useReactToPrint({
    contentRef: receiptRef,
    documentTitle: `Rent_Receipt_${receiptNumber}`,
  });

  const downloadPDF = useCallback(async () => {
    if (!receiptRef.current) return;

    try {
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "mm", "a4");

      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 10;

      let imgWidth = pageWidth - margin * 2;
      let imgHeight = (canvas.height * imgWidth) / canvas.width;

      if (imgHeight > pageHeight - margin * 2) {
        imgHeight = pageHeight - margin * 2;
        imgWidth = (canvas.width * imgHeight) / canvas.height;
      }

      pdf.addImage(
        imgData,
        "PNG",
        (pageWidth - imgWidth) / 2,
        margin,
        imgWidth,
        imgHeight,
      );

      pdf.save(`Rent_Receipt_${receiptNumber}.pdf`);
    } catch (error) {
      console.error("Failed to download receipt PDF:", error);
      alert("Failed to generate PDF receipt. Please use Print instead.");
    }
  }, [receiptNumber]);

  useEffect(() => {
    if (!open || !payment || !autoAction) return;

    const timer = setTimeout(async () => {
      if (autoAction === "download") {
        await downloadPDF();
      } else if (autoAction === "print") {
        handlePrint();
      }
      onActionComplete?.();
    }, 100);

    return () => clearTimeout(timer);
  }, [open, payment, autoAction, downloadPDF, handlePrint, onActionComplete]);

  if (!open || !payment) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative z-10 w-full max-w-xl bg-white rounded-2xl shadow-xl flex flex-col max-h-[90vh]">
        <ReceiptContent
          ref={receiptRef}
          payment={payment}
          tenant={tenant}
          house={house}
          receiptNumber={receiptNumber}
        />

        <div className="border-t bg-white p-4 flex justify-end gap-3 sticky bottom-0">
          <button
            onClick={downloadPDF}
            className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            📄 Download PDF
          </button>

          <button
            onClick={handlePrint}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            🖨️ Print
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptDialog;

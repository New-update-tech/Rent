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

  const handleShare = async () => {
    if (!payment) return;
    const tenantName = tenant?.tenantName || payment.tenantName || "Tenant";
    const houseNumber = house?.houseNumber || payment.houseNumber || "-";
    const ebNumber = house?.ebNumber || payment.ebNumber || "-";
    const rentAmount = Number(payment.rentAmount ?? payment.amount ?? 0);
    const paidAmount = Number(payment.paidAmount ?? payment.amount ?? 0);
    const dueAmount = Number(payment.dueAmount ?? 0);
    const period =
      payment.monthLabel ||
      (payment.month && payment.year ? `${payment.month}/${payment.year}` : "");

    const text = `Rent Bill Copy / Receipt
Receipt No: ${receiptNumber}
${period ? `Month: ${period}\n` : ""}Tenant: ${tenantName}
House No: ${houseNumber}
EB Number: ${ebNumber}
Monthly Rent: ₹${rentAmount}
Paid Amount: ₹${paidAmount}
Due Amount: ₹${dueAmount}
Status: ${payment.status || "Paid"}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Rent Receipt ${receiptNumber}`,
          text,
        });
        return;
      } catch {
        // Fallback to WhatsApp share
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  if (!open || !payment) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-3 sm:p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative z-10 w-full max-w-xl bg-white rounded-2xl shadow-xl flex flex-col max-h-[92dvh] overflow-hidden">
        <ReceiptContent
          ref={receiptRef}
          payment={payment}
          tenant={tenant}
          house={house}
          receiptNumber={receiptNumber}
        />

        <div className="border-t bg-white p-3 sm:p-4 flex flex-wrap justify-end gap-2 sticky bottom-0">
          <button
            type="button"
            onClick={downloadPDF}
            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700"
          >
            Download PDF
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600"
          >
            Share
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            Print
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded-lg text-sm font-medium hover:bg-gray-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptDialog;

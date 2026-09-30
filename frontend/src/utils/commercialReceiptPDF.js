import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export const downloadCommercialReceipt = async (receiptRef, receiptNo) => {
  if (!receiptRef.current) return;

  const canvas = await html2canvas(receiptRef.current, {
    scale: 2,
    useCORS: true,
  });

  const imgData = canvas.toDataURL("image/png");

  const pdf = new jsPDF("p", "mm", "a4");

  const pdfWidth = pdf.internal.pageSize.getWidth();

  const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

  pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

  pdf.save(`Receipt-${receiptNo}.pdf`);
};

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const exportCommercialPaymentsPDF = (payments) => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(18);
  doc.text("Commercial Payment History", 14, 20);

  // Date
  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);

  autoTable(doc, {
    startY: 35,

    head: [
      [
        "Receipt",
        "Company",
        "Property",
        "Date",
        "Rent",
        "Paid",
        "Balance",
        "Status",
      ],
    ],

    body: payments.map((payment) => [
      payment.receiptNumber || "-",
      payment.companyId?.companyName || "-",
      payment.propertyId?.propertyName || "-",
      payment.paymentDate
        ? new Date(payment.paymentDate).toLocaleDateString()
        : "-",
      payment.monthlyRent || 0,
      payment.paidAmount || 0,
      payment.balanceAmount || 0,
      payment.status || "-",
    ]),

    styles: {
      fontSize: 9,
      cellPadding: 2,
    },

    headStyles: {
      fillColor: [249, 115, 22], // Orange
      textColor: 255,
    },
  });

  doc.save("Commercial_Payment_History.pdf");
};

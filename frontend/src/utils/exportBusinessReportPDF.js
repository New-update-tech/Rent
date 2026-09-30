import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const exportBusinessReportPDF = (dashboard) => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Commercial Business Report", 14, 18);

  doc.setFontSize(11);

  doc.text(`Total Properties : ${dashboard.totalProperties}`, 14, 35);
  doc.text(`Occupied : ${dashboard.occupiedProperties}`, 14, 43);
  doc.text(`Vacant : ${dashboard.vacantProperties}`, 14, 51);

  doc.text(`Companies : ${dashboard.totalCompanies}`, 100, 35);
  doc.text(`Active Leases : ${dashboard.activeLeases}`, 100, 43);
  doc.text(`Verified Companies : ${dashboard.verifiedCompanies}`, 100, 51);

  doc.text(`Monthly Revenue : ₹${dashboard.monthlyRevenueTotal}`, 14, 66);

  doc.text(`Pending Rent : ₹${dashboard.pendingRent}`, 100, 66);

  autoTable(doc, {
    startY: 80,

    head: [["Company", "Property", "Paid", "Method", "Date"]],

    body:
      dashboard.recentPayments?.map((payment) => [
        payment.companyName,
        payment.propertyId?.propertyName || "-",
        payment.paidAmount,
        payment.paymentMethod,
        payment.paymentDate
          ? new Date(payment.paymentDate).toLocaleDateString()
          : "-",
      ]) || [],
  });

  doc.save("Commercial_Business_Report.pdf");
};

export default exportBusinessReportPDF;

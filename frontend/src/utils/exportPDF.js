import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const exportTenantPDF = (tenants) => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(18);
  doc.text("Tenant Summary Report", 14, 18);

  // Date
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleDateString("en-GB")}`, 14, 26);

  autoTable(doc, {
    startY: 35,
    head: [["Tenant", "Phone", "House", "Rent", "Join Date", "Status"]],
    body: tenants.map((tenant) => [
      tenant.tenantName,
      tenant.phone,
      tenant.houseNumber,
      `₹ ${tenant.monthlyRent}`,
      tenant.joinDate,
      tenant.status || "Active",
    ]),
    styles: {
      fontSize: 10,
      halign: "center",
    },
    headStyles: {
      fillColor: [41, 128, 185],
    },
  });

  doc.save("TenantSummary.pdf");
};

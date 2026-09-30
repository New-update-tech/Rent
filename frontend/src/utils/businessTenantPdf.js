import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const downloadBusinessTenantPDF = (tenant) => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(20);
  doc.setTextColor(255, 102, 0);
  doc.text("Business Tenant Profile", 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 26);

  autoTable(doc, {
    startY: 35,
    head: [["Field", "Value"]],
    body: [
      ["Company", tenant.companyName],
      ["Business Type", tenant.businessType],
      ["Industry", tenant.industry],
      ["GST Number", tenant.gstNumber],
      ["PAN Number", tenant.panNumber],
      ["CIN Number", tenant.cinNumber],
      ["Registration No", tenant.registrationNumber],
      ["Incorporation", tenant.incorporationDate],

      ["Contact Person", tenant.contactPersonName],
      ["Designation", tenant.designation],
      ["Mobile", tenant.mobile],
      ["Alternate Mobile", tenant.alternateMobile],
      ["Email", tenant.email],

      ["Address", tenant.address],
      ["State", tenant.state],
      ["District", tenant.district],
      ["City", tenant.city],
      ["Pincode", tenant.pincode],

      ["Property", tenant.propertyId?.propertyName || "-"],
      ["Lease Start", tenant.leaseStartDate],
      ["Lease End", tenant.leaseEndDate],
      ["Monthly Rent", tenant.monthlyRent],
      ["Security Deposit", tenant.securityDeposit],
      ["Rent Due Day", tenant.rentDueDay],
      ["Lease Status", tenant.leaseStatus],
    ],
    theme: "grid",
    headStyles: {
      fillColor: [249, 115, 22],
    },
  });

  doc.save(`${tenant.companyName}-Profile.pdf`);
};

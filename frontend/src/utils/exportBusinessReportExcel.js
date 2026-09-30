import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const exportBusinessReportExcel = (dashboard) => {
  const summary = [
    { Metric: "Total Properties", Value: dashboard.totalProperties },
    { Metric: "Occupied Properties", Value: dashboard.occupiedProperties },
    { Metric: "Vacant Properties", Value: dashboard.vacantProperties },
    { Metric: "Total Companies", Value: dashboard.totalCompanies },
    { Metric: "Active Leases", Value: dashboard.activeLeases },
    { Metric: "Verified Companies", Value: dashboard.verifiedCompanies },
    { Metric: "Monthly Revenue", Value: dashboard.monthlyRevenueTotal },
    { Metric: "Pending Rent", Value: dashboard.pendingRent },
  ];

  const payments =
    dashboard.recentPayments?.map((payment) => ({
      Company: payment.companyName,
      Property: payment.propertyId?.propertyName || "-",
      PaidAmount: payment.paidAmount,
      Balance: payment.balanceAmount,
      Status: payment.status,
      PaymentMethod: payment.paymentMethod,
      PaymentDate: payment.paymentDate
        ? new Date(payment.paymentDate).toLocaleDateString()
        : "-",
    })) || [];

  const workbook = XLSX.utils.book_new();

  const summarySheet = XLSX.utils.json_to_sheet(summary);
  XLSX.utils.book_append_sheet(workbook, summarySheet, "Summary");

  const paymentSheet = XLSX.utils.json_to_sheet(payments);
  XLSX.utils.book_append_sheet(workbook, paymentSheet, "Recent Payments");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const file = new Blob([excelBuffer], {
    type: "application/octet-stream",
  });

  saveAs(file, "Commercial_Business_Report.xlsx");
};

export default exportBusinessReportExcel;

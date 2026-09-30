import * as XLSX from "xlsx";

export const exportCommercialPaymentsExcel = (payments) => {
  const data = payments.map((payment) => ({
    Receipt: payment.receiptNumber,
    Company: payment.companyId?.companyName,
    Property: payment.propertyId?.propertyName,
    Date: payment.paymentDate
      ? new Date(payment.paymentDate).toLocaleDateString()
      : "-",
    Rent: payment.monthlyRent,
    Paid: payment.paidAmount,
    Balance: payment.balanceAmount,
    Status: payment.status,
    Method: payment.paymentMethod,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Commercial Payments");

  XLSX.writeFile(workbook, "Commercial_Payment_History.xlsx");
};

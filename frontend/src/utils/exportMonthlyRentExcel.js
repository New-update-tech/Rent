import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const buildExportRows = (rows = [], taxRate = 0, monthLabel = "") => {
  const safeTaxRate = Number.isFinite(Number(taxRate)) ? Number(taxRate) : 0;
  const taxLabel =
    safeTaxRate === 0 ? "0% (TBD)" : `${safeTaxRate}%`;

  return rows.map((row) => {
    const rent = Number(row.rentAmount ?? 0);
    const paid = Number(row.paidAmount ?? 0);
    const due = Number(row.dueAmount ?? 0);
    const taxAmount = Number(((rent * safeTaxRate) / 100).toFixed(2));
    const totalAmount = Number((rent + taxAmount).toFixed(2));
    const label = row.monthLabel || monthLabel || "";

    return {
      "Tenant Name": row.tenantName || "-",
      "House Number": row.houseNumber || "-",
      "EB Number": row.ebNumber || "-",
      "Monthly Rent": rent,
      "Paid Amount": paid,
      "Due Amount": due,
      "GST / Tax Rate": taxLabel,
      "GST / Tax": taxAmount,
      "Total Amount": totalAmount,
      Status: row.status || "Not Paid",
      "Monthly Rent Summary":
        row.summaryText ||
        `${label} — Paid ₹${paid} / Rent ₹${rent} (Due ₹${due})`,
    };
  });
};

export const exportMonthlyRentExcel = (
  rows = [],
  { taxRate = 0, monthLabel = "Monthly" } = {},
) => {
  const exportRows = buildExportRows(rows, taxRate, monthLabel);
  const worksheet = XLSX.utils.json_to_sheet(exportRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Monthly Rent Summary");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const safeSlug = String(monthLabel || "Monthly").replace(/\s+/g, "_");
  const file = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  saveAs(file, `Monthly_Rent_Summary_${safeSlug}.xlsx`);
};

export const exportMonthlyRentCSV = (
  rows = [],
  { taxRate = 0, monthLabel = "Monthly" } = {},
) => {
  const exportRows = buildExportRows(rows, taxRate, monthLabel);
  const worksheet = XLSX.utils.json_to_sheet(exportRows);
  const csv = XLSX.utils.sheet_to_csv(worksheet);

  const safeSlug = String(monthLabel || "Monthly").replace(/\s+/g, "_");
  const file = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  saveAs(file, `Monthly_Rent_Summary_${safeSlug}.csv`);
};

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export const exportTenantExcel = (tenants) => {
  const data = tenants.map((tenant) => ({
    "Tenant Name": tenant.tenantName,
    Phone: tenant.phone,
    "House Number": tenant.houseNumber,
    "Monthly Rent": tenant.monthlyRent,
    "Join Date": tenant.joinDate,
    Status: tenant.status || "Active",
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Tenant Summary");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const file = new Blob([excelBuffer], {
    type: "application/octet-stream",
  });

  saveAs(file, "TenantSummary.xlsx");
};

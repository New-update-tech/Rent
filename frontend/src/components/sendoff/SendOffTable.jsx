import React from "react";
import { MdOutlineFileDownload } from "react-icons/md";
import { FaWhatsapp } from "react-icons/fa";
import toast from "react-hot-toast";
import axios from "axios";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import useApi from "../../hook/useApi";

const SendOffTable = ({ sendOffs, fetchSendOffs }) => {
  const api = useApi();
  const handleDownloadOptions = async (item) => {
    const result = await Swal.fire({
      title: "Download File 📥",
      text: "Choose format",
      showDenyButton: true,
      showCancelButton: true,

      confirmButtonText: "PDF",
      denyButtonText: "Excel",
      cancelButtonText: "Text",
    });

    if (result.isConfirmed) {
      downloadPDF(item);
    } else if (result.isDenied) {
      downloadExcel(item);
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      downloadText(item);
    }
  };

  const downloadPDF = (item) => {
    const doc = new jsPDF();

    doc.text("Allocation Details", 14, 15);

    autoTable(doc, {
      startY: 25,
      head: [["Field", "Value"]],
      body: [
        ["Tenant", item.tenantName],
        ["Phone", item.phone],
        ["House", item.houseNumber],
        ["Rent", item.rentAmount],
        ["Advance", item.advanceAmount],
        ["Status", item.status],
      ],
    });

    doc.save(`${item.tenantName}.pdf`);
  };

  const downloadExcel = (item) => {
    const ws = XLSX.utils.json_to_sheet([item]);

    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, "Allocation");

    XLSX.writeFile(wb, `${item.tenantName}.xlsx`);
  };

  const downloadText = (item) => {
    const content = `
Tenant: ${item.tenantName}
Phone: ${item.phone}
House: ${item.houseNumber}
Rent: ${item.rentAmount}
Advance: ${item.advanceAmount}
Status: ${item.status}
`;

    const blob = new Blob([content], { type: "text/plain" });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = `${item.tenantName}.txt`;

    link.click();
  };

  const handleShare = (item) => {
    const text = `
    🏠 Send Off Details

    👤 Tenant: ${item.tenantName}
    🏡 House: ${item.houseNumber}
    💰 Advance: ₹${item.advance}
    📌 Payable: ₹${item.tenantPayable}
    ✅ Collectible: ₹${item.tenantCollectible}
    `;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/sendoff/delete/${id}`);

      toast.success("Deleted successfully");

      fetchSendOffs();
    } catch (error) {
      console.log(error);

      toast.error("Delete failed");
    }
  };

  return (
    <div className="overflow-auto max-h-96 max-w-full scrollbar-thin scrollbar-thumb-blue-400 scrollbar-track-blue-200 rounded-md">
      <table className="min-w-full border border-gray-300 text-sm text-center">
        {/* Header */}
        <thead className="bg-[#E2E4FF]">
          <tr>
            {[
              "Name",
              "House No",
              "Location",
              "Date",
              "Expense Paid By",
              "Advance",
              "Tenant Exp.",
              "Rent Balance",
              "Deductions",
              "Tenant Payable",
              "Final Refund",
              "Status",
              "Download",
              "Share",
              "Delete",
            ].map((head, i) => (
              <th key={i} className="border border-gray-300 px-4 py-2">
                {head}
              </th>
            ))}
          </tr>
        </thead>

        {/* Body */}
        <tbody>
          {sendOffs.map((item, i) => (
            <tr key={i} className="bg-white hover:bg-blue-100 ">
              <td className="border px-4 py-2">{item.tenantName}</td>

              <td className="border px-4 py-2">{item.houseNumber}</td>

              <td className="border px-4 py-2">{item.houseLocation}</td>

              <td className="border px-4 py-2">
                {new Date(item.handoverDate).toLocaleDateString("en-GB")}
              </td>

              <td className="border px-4 py-2">{item.expensePaidBy}</td>

              <td className="border px-4 py-2">₹{item.advance ?? 0}</td>

              <td className="border px-4 py-2 text-blue-600">
                ₹{item.tenantPaidExpense ?? 0}
              </td>

              <td className="border px-4 py-2">
                ₹{item.pendingDues ?? item.rentBalance ?? 0}
              </td>

              <td className="border px-4 py-2 text-left whitespace-nowrap">
                {Array.isArray(item.deductions) && item.deductions.length > 0 ? (
                  <div className="text-xs space-y-0.5">
                    {item.deductions.map((row, idx) => (
                      <div key={idx}>
                        {row.label}: ₹{row.amount ?? 0}
                      </div>
                    ))}
                    <div className="font-semibold border-t pt-0.5">
                      Total: ₹{item.totalDeductions ?? 0}
                    </div>
                  </div>
                ) : (
                  <span>₹{item.drainage ?? 0}</span>
                )}
              </td>

              <td className="border px-4 py-2">₹{item.tenantPayable ?? 0}</td>

              <td className="border px-4 py-2 font-semibold">
                ₹{item.finalRefund ?? item.tenantCollectible ?? 0}
              </td>

              <td className="border px-4 py-2">
                <span
                  className={`px-2 py-1 rounded text-sm ${
                    (item.finalRefund ?? item.tenantCollectible ?? 0) > 0
                      ? "bg-green-100 text-green-700"
                      : (item.finalRefund ?? item.tenantCollectible ?? 0) < 0
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {(item.finalRefund ?? item.tenantCollectible ?? 0) > 0
                    ? "Refund Pending"
                    : (item.finalRefund ?? item.tenantCollectible ?? 0) < 0
                      ? "Tenant Due"
                      : "Settled"}
                </span>
              </td>
              <td className="border px-4 py-2">
                <button
                  onClick={() => handleDownloadOptions(item)}
                  className="text-blue-600 hover:scale-110 transition"
                >
                  <MdOutlineFileDownload size={20} />
                </button>
              </td>

              <td className="border px-4 py-2">
                <button
                  onClick={() => handleShare(item)}
                  className="text-green-600"
                >
                  <FaWhatsapp size={20} />
                </button>
              </td>
              <td className="border px-4 py-2">
                <button
                  onClick={() => handleDelete(item._id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SendOffTable;

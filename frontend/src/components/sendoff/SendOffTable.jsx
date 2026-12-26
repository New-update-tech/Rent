import React, { useState } from "react";
import { MdOutlineFileDownload } from "react-icons/md";
import { FaWhatsapp } from "react-icons/fa";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import useApi from "../../hook/useApi";

const isSendOffKeyRecord = (item) => {
  const hasHandoverFinancials =
    (item.advance != null && Number(item.advance) > 0) ||
    (item.rentBalance != null && Number(item.rentBalance) > 0) ||
    item.tenantPayable != null ||
    item.tenantCollectible != null ||
    Boolean(item.allocationId);
  const hasDeductionRows =
    Array.isArray(item.deductions) && item.deductions.length > 0;
  return hasHandoverFinancials || hasDeductionRows;
};

const isSettledRecord = (item) =>
  Boolean(item.refundSettled) ||
  String(item.status || "").trim().toLowerCase() === "settled";

const getDisplayStatus = (item) => {
  if (isSettledRecord(item)) {
    return { label: "Settled", className: "bg-green-100 text-green-700" };
  }
  const finalAmount = Number(item.finalRefund ?? item.tenantCollectible ?? 0);
  if (finalAmount > 0) {
    return {
      label: "Refund Pending",
      className: "bg-amber-100 text-amber-800",
    };
  }
  if (finalAmount < 0) {
    return { label: "Tenant Due", className: "bg-red-100 text-red-700" };
  }
  return { label: item.status || "Settled", className: "bg-green-100 text-green-700" };
};

const SendOffTable = ({ sendOffs = [], fetchSendOffs, onSettled }) => {
  const api = useApi();
  const [settlingId, setSettlingId] = useState(null);

  const handleDownloadOptions = async (item) => {
    const result = await Swal.fire({
      title: "Download Tenant Exit Summary",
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
    const statusInfo = getDisplayStatus(item);
    doc.text("Tenant Exit Settlement Details", 14, 15);

    autoTable(doc, {
      startY: 25,
      head: [["Field", "Value"]],
      body: [
        ["Tenant", item.tenantName || "-"],
        ["Property No", item.houseNumber || "-"],
        ["Location", item.houseLocation || "-"],
        [
          "Handover Date",
          item.handoverDate
            ? new Date(item.handoverDate).toLocaleDateString("en-GB")
            : "-",
        ],
        ["Advance", `Rs. ${item.advance ?? 0}`],
        ["Tenant-Paid Exp.", `Rs. ${item.tenantPaidExpense ?? 0}`],
        ["Pending Rent", `Rs. ${item.pendingDues ?? item.rentBalance ?? 0}`],
        ["Total Deductions", `Rs. ${item.totalDeductions ?? item.drainage ?? 0}`],
        ["Final Refund", `Rs. ${item.finalRefund ?? item.tenantCollectible ?? 0}`],
        ["Status", statusInfo.label],
      ],
    });

    doc.save(`SendOff_${item.tenantName || "Tenant"}.pdf`);
  };

  const downloadExcel = (item) => {
    const statusInfo = getDisplayStatus(item);
    const row = {
      Tenant: item.tenantName || "",
      "Property No": item.houseNumber || "",
      Location: item.houseLocation || "",
      Date: item.handoverDate
        ? new Date(item.handoverDate).toLocaleDateString("en-GB")
        : "",
      Advance: item.advance ?? 0,
      "Tenant Exp.": item.tenantPaidExpense ?? 0,
      "Pending Rent": item.pendingDues ?? item.rentBalance ?? 0,
      Deductions: item.totalDeductions ?? item.drainage ?? 0,
      "Final Refund": item.finalRefund ?? item.tenantCollectible ?? 0,
      Status: statusInfo.label,
    };
    const ws = XLSX.utils.json_to_sheet([row]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "SendOff");
    XLSX.writeFile(wb, `SendOff_${item.tenantName || "Tenant"}.xlsx`);
  };

  const downloadText = (item) => {
    const statusInfo = getDisplayStatus(item);
    const content = `Tenant: ${item.tenantName || "-"}
House No: ${item.houseNumber || "-"}
Location: ${item.houseLocation || "-"}
Advance: ₹${item.advance ?? 0}
Pending Rent: ₹${item.pendingDues ?? item.rentBalance ?? 0}
Deductions: ₹${item.totalDeductions ?? item.drainage ?? 0}
Tenant-Paid Exp.: ₹${item.tenantPaidExpense ?? 0}
Final Refund: ₹${item.finalRefund ?? item.tenantCollectible ?? 0}
Status: ${statusInfo.label}
`;

    const blob = new Blob([content], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `SendOff_${item.tenantName || "Tenant"}.txt`;
    link.click();
  };

  const handleShare = (item) => {
    const statusInfo = getDisplayStatus(item);
    const text = `Tenant Exit Details

Tenant: ${item.tenantName || "-"}
Property: ${item.houseNumber || "-"}
Advance: ₹${item.advance ?? 0}
Pending Rent: ₹${item.pendingDues ?? item.rentBalance ?? 0}
Deductions: ₹${item.totalDeductions ?? item.drainage ?? 0}
Final Refund: ₹${item.finalRefund ?? item.tenantCollectible ?? 0}
Status: ${statusInfo.label}`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  const handleSettleRefund = async (item) => {
    const finalAmount = Number(item.finalRefund ?? item.tenantCollectible ?? 0);
    const confirmResult = await Swal.fire({
      title: "Pay / Settle Refund?",
      html: `<div style="text-align:left;font-size:14px;line-height:1.6">
        <p><strong>Tenant:</strong> ${item.tenantName || "-"}</p>
        <p><strong>Property:</strong> ${item.houseNumber || "-"}</p>
        <p><strong>Settlement Amount:</strong> ₹${finalAmount.toLocaleString("en-IN")}</p>
        <p style="margin-top:8px;color:#4b5563">Confirming will automatically:</p>
        <ul style="margin-left:18px;color:#4b5563;list-style:disc">
          <li>Mark this refund as <strong>Settled</strong></li>
          <li>Mark the Tenant as <strong>Inactive / Vacated</strong> (view-only)</li>
          <li>Mark the Allocation as <strong>Inactive / Vacated</strong></li>
          <li>Switch Property ${item.houseNumber || ""} to <strong>Ready to Occupy</strong></li>
        </ul>
      </div>`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#16a34a",
      confirmButtonText: "Yes, Pay / Settle Refund",
      cancelButtonText: "Cancel",
    });

    if (!confirmResult.isConfirmed) return;

    try {
      setSettlingId(item._id);
      const res = await api.patch(`/api/sendoff/settle/${item._id}`);
      toast.success(
        res.data?.message ||
          "Refund settled and statuses synced across all pages!",
      );
      if (onSettled) {
        onSettled(res.data?.data);
      } else {
        fetchSendOffs?.();
      }
    } catch (error) {
      console.error("Settle refund failed:", error?.response?.status, error?.response?.data || error);
      const apiMessage =
        typeof error?.response?.data?.message === "string"
          ? error.response.data.message
          : typeof error?.response?.data === "string" &&
              error.response.data.length < 180
            ? error.response.data
            : "";
      const status = error?.response?.status;
      const fallbackMsg = status
        ? status === 404
          ? "Settle endpoint not found (HTTP 404). Make sure the latest backend is deployed."
          : `Failed to settle refund (HTTP ${status}).`
        : error?.message || "Failed to settle refund.";
      toast.error(apiMessage || fallbackMsg);
    } finally {
      setSettlingId(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/sendoff/delete/${id}`);
      toast.success("Deleted successfully");
      fetchSendOffs?.();
    } catch (error) {
      console.log(error);
      toast.error("Delete failed");
    }
  };

  const rows = Array.isArray(sendOffs) ? sendOffs : [];

  return (
    <div className="w-full">
      {/* Mobile Cards (390px friendly) */}
      <div className="space-y-3 md:hidden">
        {rows.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 text-center text-sm text-gray-500">
            No tenant exit records found.
          </div>
        ) : (
          rows.map((item) => {
            const statusInfo = getDisplayStatus(item);
            const canSettle =
              isSendOffKeyRecord(item) && !isSettledRecord(item);
            const finalAmount = Number(
              item.finalRefund ?? item.tenantCollectible ?? 0,
            );
            return (
              <div
                key={item._id}
                className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">
                      {item.tenantName || "-"}
                    </p>
                    <p className="text-xs text-gray-500">
                      House {item.houseNumber || "-"} ·{" "}
                      {item.houseLocation || "-"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {item.handoverDate
                        ? new Date(item.handoverDate).toLocaleDateString("en-GB")
                        : "-"}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusInfo.className}`}
                  >
                    {statusInfo.label}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-gray-50 p-2">
                    <p className="text-gray-500">Advance</p>
                    <p className="font-semibold">₹{item.advance ?? 0}</p>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-2">
                    <p className="text-gray-500">Pending Rent</p>
                    <p className="font-semibold">
                      ₹{item.pendingDues ?? item.rentBalance ?? 0}
                    </p>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-2">
                    <p className="text-gray-500">Deductions</p>
                    <p className="font-semibold text-red-600">
                      ₹{item.totalDeductions ?? item.drainage ?? 0}
                    </p>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-2">
                    <p className="text-gray-500">Final Refund</p>
                    <p className="font-bold text-green-700">₹{finalAmount}</p>
                  </div>
                </div>

                {canSettle && (
                  <button
                    type="button"
                    disabled={settlingId === item._id}
                    onClick={() => handleSettleRefund(item)}
                    className="w-full rounded-lg bg-green-600 hover:bg-green-700 text-white py-2 px-3 text-sm font-semibold disabled:opacity-50"
                  >
                    {settlingId === item._id
                      ? "Settling..."
                      : "Pay / Settle Refund"}
                  </button>
                )}

                <div className="flex items-center justify-end gap-2 pt-1 border-t">
                  <button
                    type="button"
                    onClick={() => handleDownloadOptions(item)}
                    className="rounded-lg border px-2.5 py-1.5 text-blue-600"
                    title="Download"
                  >
                    <MdOutlineFileDownload size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare(item)}
                    className="rounded-lg border px-2.5 py-1.5 text-green-600"
                    title="Share on WhatsApp"
                  >
                    <FaWhatsapp size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item._id)}
                    className="rounded-lg bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 text-xs font-medium"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-auto max-h-96 max-w-full rounded-md border border-gray-200">
        <table className="min-w-full border-collapse text-sm text-center">
          <thead className="bg-[#E2E4FF] sticky top-0 z-10">
            <tr>
              {[
                "Name",
                "Property No",
                "Location",
                "Date",
                "Expense Paid By",
                "Advance",
                "Tenant Exp.",
                "Pending Rent",
                "Deductions",
                "Tenant Payable",
                "Final Refund",
                "Status",
                "Settle Refund",
                "Download",
                "Share",
                "Delete",
              ].map((head, i) => (
                <th
                  key={i}
                  className="border border-gray-300 px-3 py-2 whitespace-nowrap"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={16} className="py-8 text-gray-500">
                  No tenant exit records found.
                </td>
              </tr>
            ) : (
              rows.map((item) => {
                const statusInfo = getDisplayStatus(item);
                const settled = isSettledRecord(item);
                const canSettle = isSendOffKeyRecord(item) && !settled;
                return (
                  <tr key={item._id} className="bg-white hover:bg-blue-50">
                    <td className="border px-3 py-2 whitespace-nowrap">
                      {item.tenantName}
                    </td>
                    <td className="border px-3 py-2 whitespace-nowrap">
                      {item.houseNumber}
                    </td>
                    <td className="border px-3 py-2 whitespace-nowrap">
                      {item.houseLocation}
                    </td>
                    <td className="border px-3 py-2 whitespace-nowrap">
                      {item.handoverDate
                        ? new Date(item.handoverDate).toLocaleDateString("en-GB")
                        : "-"}
                    </td>
                    <td className="border px-3 py-2 capitalize">
                      {item.expensePaidBy}
                    </td>
                    <td className="border px-3 py-2">₹{item.advance ?? 0}</td>
                    <td className="border px-3 py-2 text-blue-600">
                      ₹{item.tenantPaidExpense ?? 0}
                    </td>
                    <td className="border px-3 py-2">
                      ₹{item.pendingDues ?? item.rentBalance ?? 0}
                    </td>
                    <td className="border px-3 py-2 text-left whitespace-nowrap">
                      {Array.isArray(item.deductions) &&
                      item.deductions.length > 0 ? (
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
                    <td className="border px-3 py-2">
                      ₹{item.tenantPayable ?? 0}
                    </td>
                    <td className="border px-3 py-2 font-semibold">
                      ₹{item.finalRefund ?? item.tenantCollectible ?? 0}
                    </td>
                    <td className="border px-3 py-2 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusInfo.className}`}
                      >
                        {statusInfo.label}
                      </span>
                    </td>
                    <td className="border px-3 py-2 whitespace-nowrap">
                      {canSettle ? (
                        <button
                          type="button"
                          disabled={settlingId === item._id}
                          onClick={() => handleSettleRefund(item)}
                          className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50"
                        >
                          {settlingId === item._id
                            ? "Settling..."
                            : "Pay / Settle Refund"}
                        </button>
                      ) : settled ? (
                        <span className="text-xs font-medium text-green-700">
                          Settled
                          {item.settledAt
                            ? ` (${new Date(item.settledAt).toLocaleDateString("en-GB")})`
                            : ""}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">Expense</span>
                      )}
                    </td>
                    <td className="border px-3 py-2">
                      <button
                        type="button"
                        onClick={() => handleDownloadOptions(item)}
                        className="text-blue-600 hover:scale-110 transition"
                        title="Download"
                      >
                        <MdOutlineFileDownload size={20} />
                      </button>
                    </td>
                    <td className="border px-3 py-2">
                      <button
                        type="button"
                        onClick={() => handleShare(item)}
                        className="text-green-600 hover:scale-110 transition"
                        title="Share"
                      >
                        <FaWhatsapp size={20} />
                      </button>
                    </td>
                    <td className="border px-3 py-2">
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SendOffTable;

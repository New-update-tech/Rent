import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import NewAllocation from "../components/keyhandover/NewAllocation";
import Header from "../components/dashboard/Header";
import HouseList from "../components/keyhandover/HouseList";
import DropDown from "../components/common/DropDown";
import { MdOutlineFileDownload } from "react-icons/md";
import { FaRegShareSquare } from "react-icons/fa";
import Button from "../components/common/Button";
import axios from "axios";
import * as XLSX from "xlsx";
import DatePicker from "react-datepicker";
import toast from "react-hot-toast";
import SendOffTable from "../components/sendoff/SendOffTable";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useAuth } from "@clerk/clerk-react";
import useApi from "../hook/useApi";

const SendOffKeyPage = () => {
  const api = useApi();
  const navigate = useNavigate();
  const { isLoaded, isSignedIn } = useAuth();
  const [sendOffs, setSendOffs] = useState([]);
  const [rentPayments, setRentPayments] = useState([]);
  const [rentCheckNote, setRentCheckNote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [handoverDate, setHandoverDate] = useState(new Date());
  const formattedDate = handoverDate
    ? handoverDate.toLocaleDateString("en-GB")
    : "";

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const [allocations, setAllocations] = useState([]);
  const [deductions, setDeductions] = useState([
    { label: "Drainage", amount: "" },
  ]);
  const [form, setForm] = useState({
    allocationId: "",
    tenantId: "",
    tenantName: "",
    vacantHouseNumber: "",
    houseLocation: "",
    handoverDate: "",
    advanceGiven: "",
    rentBalance: "",
    drainage: "",
    tenantPaidExpense: "",
    expensePaidBy: "",
    expenseNote: "",
  });

  const advance = Number(form.advanceGiven || 0);
  const tenantPaidExpense = Number(form.tenantPaidExpense || 0);
  const pendingDues = Number(form.rentBalance || 0);
  const rentBalance = pendingDues;
  const totalDeductions = deductions.reduce(
    (sum, row) => sum + (Number(row.amount) || 0),
    0,
  );
  const drainage = totalDeductions;

  // tenant payable & final refund:
  // Final Refund = Advance + Expense Paid by Tenant - Deductions/Owner-Paid Expenses - Pending Rent
  const tenantPayable = pendingDues + totalDeductions;
  const finalRefund =
    advance + tenantPaidExpense - totalDeductions - pendingDues;
  const tenantCollectible = finalRefund;

  const handleDeductionChange = (index, field, value) => {
    setDeductions((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  };

  const addDeductionRow = () => {
    setDeductions((prev) => [...prev, { label: "", amount: "" }]);
  };

  const removeDeductionRow = (index) => {
    setDeductions((prev) =>
      prev.length <= 1 ? [{ label: "", amount: "" }] : prev.filter((_, i) => i !== index),
    );
  };

  const data = [
    [
      form.tenantName,
      form.vacantHouseNumber,
      form.houseLocation,
      formattedDate,
      form.expensePaidBy,
      formatCurrency(advance),
      formatCurrency(rentBalance),
      formatCurrency(tenantPayable),
      formatCurrency(tenantCollectible),
      <span
        className={`px-2 py-1 rounded text-sm ${
          tenantCollectible > 0
            ? "bg-green-100 text-green-700"
            : "bg-red-100 text-red-700"
        }`}
      >
        {tenantCollectible > 0 ? "Completed" : "Pending"}
      </span>,
    ],
  ];

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    fetchAllocations();
    fetchSendOffs();
    fetchRentPayments();
  }, [isLoaded, isSignedIn]);
  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    const testAuth = async () => {
      try {
        const response = await api.get("/api/auth-test");
        console.log("AUTH TEST SUCCESS:", response.data);
      } catch (error) {
        console.error(
          "AUTH TEST FAILED:",
          error.response?.status,
          error.response?.data,
        );
      }
    };

    testAuth();
  }, [isLoaded, isSignedIn]);

  const headers = [
    "Name",
    "House No",
    "House Location",
    "key handover Date",
    "Expense paid by",
    "Advance",
    "Rent Balance",
    "Tenant payable",
    "Tenant collectible",
    "Status",
  ];

  const fetchAllocations = async () => {
    try {
      const res = await api.get("/api/allocation/all");

      setAllocations(res.data.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchRentPayments = async () => {
    try {
      const res = await api.get("/api/rent-payment");
      setRentPayments(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (error) {
      console.log("Rent payments load error:", error);
    }
  };

  const activeAllocations = allocations.filter(
    (item) => !item.isDeleted && item.status === "Active",
  );

  const formatDate = (date) => {
    if (!date) return "";

    const d = new Date(date);

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const tableData = [
    {
      tenantName: form.tenantName,
      houseNumber: form.vacantHouseNumber,
      houseLocation: form.houseLocation,
      handoverDate: formattedDate,
      expensePaidBy: form.expensePaidBy,
      advance,
      rentBalance,
      tenantPayable,
      tenantCollectible,
    },
  ];

  /* ----------------HANDLE DOWNLOAD OPTIONS ---------------- */
  const handleDownloadOptions = async () => {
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
      downloadPDF();
    } else if (result.isDenied) {
      downloadExcel();
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      downloadText();
    }
  };

  /* ----------------PDF DOWNLOAD ---------------- */
  const downloadPDF = () => {
    const doc = new jsPDF();

    doc.text("Allocation List", 14, 15);

    const rows = tableData.map((item) => [
      item.tenantName,
      item.phone,
      item.houseNumber,
      item.rentAmount,
      item.advanceAmount,
      item.status,
    ]);

    autoTable(doc, {
      startY: 25,
      head: [["Tenant", "Phone", "House", "Rent", "Advance", "Status"]],
      body: rows,
    });

    doc.save("Allocation_List.pdf");
  };

  /* ----------------Text DOWNLOAD ---------------- */
  const downloadText = () => {
    const content = tableData
      .map(
        (item) =>
          `Tenant: ${item.tenantName}
Phone: ${item.phone}
House: ${item.houseNumber}
Rent: ${item.rentAmount}
Advance: ${item.advanceAmount}
Status: ${item.status}`,
      )
      .join("\n\n");

    const blob = new Blob([content], {
      type: "text/plain",
    });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "Allocation_List.txt";

    link.click();
  };

  /* ----------------Excel DOWNLOAD ---------------- */
  const downloadExcel = () => {
    const ws = XLSX.utils.json_to_sheet(tableData);

    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, "Allocations");

    XLSX.writeFile(wb, "Allocation_List.xlsx");
  };

  /* ---------------- SHARE ---------------- */
  const handleShare = () => {
    const text = `
🏠 Tenant Exit Details

👤 Tenant: ${form.tenantName}
🏡 House: ${form.vacantHouseNumber}
💰 Advance: ₹${advance}
📌 Payable: ₹${tenantPayable}
✅ Collectible: ₹${tenantCollectible}
📅 Date: ${formattedDate}
`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  const fetchSendOffs = async () => {
    try {
      const res = await api.get("/api/sendoff/all");

      setSendOffs(res.data.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSubmit = async () => {
    // validations
    if (!form.tenantName) {
      toast.error("Select tenant");
      return;
    }

    if (!handoverDate) {
      toast.error("Select handover date");
      return;
    }
    if (!form.expensePaidBy) {
      toast.error("Select expense payer");
      return;
    }

    try {
      setLoading(true);
      console.log("Submitted");
      const cleanedDeductions = deductions
        .map((row) => ({
          label: String(row.label || "").trim(),
          amount: Number(row.amount || 0),
        }))
        .filter((row) => row.label || row.amount > 0);

      if (cleanedDeductions.some((row) => !Number.isFinite(row.amount) || row.amount < 0)) {
        toast.error("Each deduction amount must be a valid non-negative number");
        return;
      }

      const payload = {
        allocationId: form.allocationId || undefined,
        tenantId: form.tenantId,
        tenantName: form.tenantName,
        houseNumber: form.vacantHouseNumber,
        houseLocation: form.houseLocation,
        handoverDate,
        expensePaidBy: form.expensePaidBy,
        advance,
        rentBalance,
        drainage: totalDeductions,
        deductions: cleanedDeductions,
        totalDeductions,
        tenantPaidExpense,
        pendingDues,
        finalRefund,
        expenseNote: form.expenseNote,
        tenantPayable,
        tenantCollectible,
        status: "Pending",
      };

      const createRes = await api.post("/api/sendoff/create", payload);
      const createdId = createRes.data?.data?._id;

      // Exact-zero refunds still need global status sync (Tenant, Allocation, Property).
      if (finalRefund === 0 && createdId) {
        try {
          await api.patch(`/api/sendoff/settle/${createdId}`);
          toast.success(
            "Zero-balance tenant exit settled and statuses synced across all pages",
          );
        } catch (settleErr) {
          console.error(
            "Auto-settle failed:",
            settleErr?.response?.status,
            settleErr?.response?.data || settleErr,
          );
          const settleMsg =
            settleErr?.response?.data?.message ||
            (settleErr?.response?.status
              ? `Saved, but auto-settle failed (HTTP ${settleErr.response.status}).`
              : settleErr?.message || "Saved, but auto-settle failed.");
          toast.error(settleMsg);
        }
      } else {
        toast.success("Tenant exit settlement saved");
      }

      await fetchSendOffs();
      await fetchAllocations();
      await fetchRentPayments();
      setForm({
        allocationId: "",
        tenantId: "",
        tenantName: "",
        vacantHouseNumber: "",
        houseLocation: "",
        advanceGiven: "",
        rentBalance: "",
        drainage: "",
        tenantPaidExpense: "",
        expensePaidBy: "",
        expenseNote: "",
      });
      setRentCheckNote(null);
      setDeductions([{ label: "Drainage", amount: "" }]);

      setHandoverDate(new Date());
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full bg-[#F3F2F9]">
      <Sidebar />
      <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col ml-0 md:ml-64">
        <Header title="Tenant Exit" showBack={true} />
        <div className="mx-auto p-4 md:p-6 bg-white rounded-md w-full max-w-350 shadow-sm mt-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <DropDown
              label="Tenant Name"
              options={activeAllocations.map((item) => ({
                label: `${item.tenantName}${item.houseNumber || item.houseId?.houseNumber ? ` (House ${item.houseNumber || item.houseId?.houseNumber})` : ""}`,
                value: item._id, // Keep allocation ID for dropdown selection
              }))}
              value={form.allocationId || ""}
              onChange={(id) => {
                const selected = activeAllocations.find((item) => item._id === id);

                if (!selected) return;

                // Use the actual tenant ID, not the allocation ID.
                const tenantId =
                  typeof selected.tenantId === "object"
                    ? selected.tenantId?._id
                    : selected.tenantId;

                const houseNumber =
                  selected.houseId?.houseNumber || selected.houseNumber || "";
                const tenantName = selected.tenantName || "";

                // Auto-check current-month rent payment status
                const norm = (val) =>
                  String(val || "")
                    .trim()
                    .toLowerCase();
                const matchedPayment = rentPayments.find((p) => {
                  const pAllocId =
                    typeof p.allocationId === "object"
                      ? p.allocationId?._id
                      : p.allocationId;
                  if (pAllocId && String(pAllocId) === String(selected._id)) {
                    return true;
                  }
                  const pTenantId =
                    typeof p.tenantId === "object"
                      ? p.tenantId?._id
                      : p.tenantId;
                  if (tenantId && pTenantId && String(pTenantId) === String(tenantId)) {
                    return true;
                  }
                  return norm(tenantName) && norm(p.tenantName) === norm(tenantName);
                });

                let autoPendingRent = String(selected.rentAmount ?? 0);
                if (matchedPayment) {
                  const due = Number(matchedPayment.dueAmount ?? 0);
                  const paid = Number(matchedPayment.paidAmount ?? 0);
                  const isPaid =
                    matchedPayment.status === "Paid" || (paid > 0 && due === 0);
                  if (isPaid) {
                    autoPendingRent = "0";
                    setRentCheckNote({
                      type: "paid",
                      text: `Current-month rent already paid (₹${paid.toLocaleString("en-IN")}). Pending Rent auto-filled as ₹0 (editable).`,
                    });
                  } else {
                    autoPendingRent = String(due);
                    setRentCheckNote({
                      type: "unpaid",
                      text: `Current-month unpaid balance: ₹${due.toLocaleString("en-IN")} (Paid ₹${paid.toLocaleString("en-IN")} of ₹${Number(matchedPayment.rentAmount || 0).toLocaleString("en-IN")}) — editable.`,
                    });
                  }
                } else {
                  setRentCheckNote({
                    type: "info",
                    text: `No current-month payment record found. Defaulted to monthly rent ₹${Number(selected.rentAmount || 0).toLocaleString("en-IN")} (editable).`,
                  });
                }

                // Auto-pull maintenance expenses for the selected house / tenant
                // (exclude prior Send-Off Key handover records so they are never double-counted)
                const isSendOffKeyRecord = (exp) => {
                  const hasHandoverFinancials =
                    (exp.advance != null && Number(exp.advance) > 0) ||
                    (exp.rentBalance != null && Number(exp.rentBalance) > 0) ||
                    exp.tenantPayable != null ||
                    exp.tenantCollectible != null ||
                    Boolean(exp.keyHandoverDate);
                  const hasDeductionRows =
                    Array.isArray(exp.deductions) && exp.deductions.length > 0;
                  return hasHandoverFinancials || hasDeductionRows;
                };
                const matchingExpenses = sendOffs.filter((exp) => {
                  if (isSendOffKeyRecord(exp)) return false;

                  const expTenantId =
                    typeof exp.tenantId === "object"
                      ? exp.tenantId?._id
                      : exp.tenantId;
                  const hasAssignedTenant =
                    Boolean(expTenantId) || Boolean(norm(exp.tenantName));
                  const sameTenant =
                    (tenantId &&
                      expTenantId &&
                      String(expTenantId) === String(tenantId)) ||
                    (norm(tenantName) &&
                      norm(exp.tenantName) === norm(tenantName));
                  const sameHouse =
                    norm(houseNumber) &&
                    norm(exp.houseNumber) === norm(houseNumber);

                  return sameTenant || (!hasAssignedTenant && sameHouse);
                });

                const tenantPaidSum = matchingExpenses
                  .filter((exp) => norm(exp.expensePaidBy) === "tenant")
                  .reduce(
                    (sum, exp) =>
                      sum + Number(exp.totalDeductions || exp.drainage || 0),
                    0,
                  );

                const ownerDeductions = matchingExpenses
                  .filter((exp) => norm(exp.expensePaidBy) === "owner")
                  .map((exp) => ({
                    label: exp.expenseNote || "Owner Expense",
                    amount: String(
                      Number(exp.totalDeductions || exp.drainage || 0),
                    ),
                  }))
                  .filter((row) => Number(row.amount) > 0);

                setForm((prev) => ({
                  ...prev,
                  allocationId: selected._id,
                  tenantId: tenantId || "",
                  tenantName,
                  vacantHouseNumber: houseNumber,
                  houseLocation:
                    selected.houseLocation || selected.houseId?.city || "",
                  advanceGiven: selected.advanceAmount ?? "",
                  rentBalance: autoPendingRent,
                  tenantPaidExpense: tenantPaidSum > 0 ? String(tenantPaidSum) : "",
                }));

                setDeductions(
                  ownerDeductions.length > 0
                    ? ownerDeductions
                    : [{ label: "Drainage", amount: "" }],
                );
              }}
            />

            <div>
              <label className="text-sm text-gray-600">Property Number</label>
              <input
                value={form.vacantHouseNumber || ""}
                readOnly
                className="w-full border rounded-lg p-3 mt-1 bg-gray-100"
              />
            </div>

            <div>
              <label className="text-sm text-gray-600">Property Location</label>
              <input
                value={form.houseLocation}
                readOnly
                className="w-full border rounded-lg p-3 mt-1 bg-gray-100"
              />
            </div>

            <DropDown
              label="Expense paid by"
              options={[
                { label: "Owner", value: "owner" },
                { label: "Tenant", value: "tenant" },
              ]}
              value={form.expensePaidBy}
              onChange={(value) =>
                setForm((prev) => ({
                  ...prev,
                  expensePaidBy: value,
                }))
              }
            />

            {[
              {
                label: "Advance Amount",
                key: "advanceGiven",
                readOnly: true,
              },
              {
                label: "Pending Rent (Auto-checked)",
                key: "rentBalance",
                readOnly: false,
                note: rentCheckNote,
              },
              {
                label: "Expense Paid by Tenant (Adds to Refund)",
                key: "tenantPaidExpense",
                readOnly: false,
              },
            ].map((field, index) => (
              <div key={`${field.key}-${index}`} className="flex flex-col">
                <label className="text-sm text-gray-600">{field.label}</label>

                <input
                  type={field.readOnly ? "text" : "number"}
                  min={field.readOnly ? undefined : "0"}
                  value={form[field.key] ?? ""}
                  readOnly={field.readOnly || false}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                  className={`w-full border rounded-lg p-3 mt-1 ${
                    field.readOnly ? "bg-gray-100" : ""
                  }`}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                />
                {field.note && (
                  <p
                    className={`mt-1 text-xs font-medium ${
                      field.note.type === "paid"
                        ? "text-green-700"
                        : field.note.type === "unpaid"
                          ? "text-amber-700"
                          : "text-gray-500"
                    }`}
                  >
                    {field.note.text}
                  </p>
                )}
              </div>
            ))}

            <div className="md:col-span-2 rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-semibold text-gray-700">
                  Deductions
                </label>
                <button
                  type="button"
                  onClick={addDeductionRow}
                  className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                >
                  + Add Deduction
                </button>
              </div>

              {deductions.map((row, index) => (
                <div
                  key={index}
                  className="flex flex-col sm:flex-row flex-wrap gap-3 items-stretch sm:items-center"
                >
                  <input
                    type="text"
                    placeholder="Deduction label (e.g., Drainage, Painting)"
                    value={row.label}
                    onChange={(e) =>
                      handleDeductionChange(index, "label", e.target.value)
                    }
                    className="flex-1 min-w-0 w-full border rounded-lg bg-white p-2.5 text-sm"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Amount"
                    value={row.amount}
                    onChange={(e) =>
                      handleDeductionChange(index, "amount", e.target.value)
                    }
                    className="w-full sm:w-40 border rounded-lg bg-white p-2.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeDeductionRow(index)}
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-100"
                  >
                    Remove
                  </button>
                </div>
              ))}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t text-sm">
                <div className="rounded-lg bg-white p-2.5 border">
                  <p className="text-xs text-gray-500">Advance</p>
                  <p className="font-semibold">{formatCurrency(advance)}</p>
                </div>
                <div className="rounded-lg bg-white p-2.5 border">
                  <p className="text-xs text-gray-500">+ Tenant-Paid Exp.</p>
                  <p className="font-semibold text-blue-600">
                    {formatCurrency(tenantPaidExpense)}
                  </p>
                </div>
                <div className="rounded-lg bg-white p-2.5 border">
                  <p className="text-xs text-gray-500">- Total Deductions</p>
                  <p className="font-semibold text-red-600">
                    {formatCurrency(totalDeductions)}
                  </p>
                </div>
                <div className="rounded-lg bg-white p-2.5 border">
                  <p className="text-xs text-gray-500">- Pending Dues</p>
                  <p className="font-semibold text-orange-600">
                    {formatCurrency(pendingDues)}
                  </p>
                </div>
                <div className="rounded-lg bg-white p-2.5 border">
                  <p className="text-xs text-gray-500">Final Refund</p>
                  <p
                    className={`font-bold ${
                      finalRefund >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {formatCurrency(finalRefund)}
                  </p>
                </div>
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-600">Expense Notes</label>

              <textarea
                rows="3"
                placeholder="Enter expense details..."
                value={form.expenseNote}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    expenseNote: e.target.value,
                  }))
                }
                className="w-full border rounded-lg p-3 mt-1"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-600">Key Handover Date</label>

            <DatePicker
              selected={handoverDate}
              onChange={(date) => setHandoverDate(date)}
              dateFormat="dd/MM/yyyy"
              wrapperClassName="w-full block"
              className="w-full border rounded-lg p-3 mt-1"
            />
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={handleDownloadOptions}
              title="Download"
              className="border-blue-400 border-2 p-2 rounded-sm hover:bg-gray-100"
            >
              <MdOutlineFileDownload color="#2696E7" size={16} />
            </button>
            <button
              type="button"
              onClick={handleShare}
              title="Share"
              className="border-2 border-blue-400 p-2 rounded-sm hover:bg-gray-100"
            >
              <FaRegShareSquare color="#2696E7" size={14} />
            </button>
          </div>

          {/* Table */}
          <div className="w-full my-8">
            <h3 className="text-base font-semibold text-gray-800 mb-3">
              Tenant Exit & Refund Settlement Records
            </h3>
            <SendOffTable
              sendOffs={sendOffs}
              fetchSendOffs={fetchSendOffs}
              onSettled={() => {
                fetchSendOffs();
                fetchAllocations();
                fetchRentPayments();
              }}
            />
          </div>

          <div className="flex flex-wrap gap-3 justify-end items-center mb-2">
            <button
              type="button"
              disabled={loading}
              onClick={handleSubmit}
              className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {loading ? "Saving Settlement..." : "Save Tenant Exit Settlement"}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="px-4 py-2.5 rounded-lg border border-green-500 bg-green-50 text-green-700 font-medium text-sm hover:bg-green-100 transition"
            >
              Share Summary
            </button>
            <button
              type="button"
              onClick={() => navigate("/welcomekey-handover")}
              className="px-4 py-2.5 rounded-lg border border-blue-500 bg-white text-blue-600 font-medium text-sm hover:bg-blue-50 transition"
            >
              + Allocate New Tenant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SendOffKeyPage;

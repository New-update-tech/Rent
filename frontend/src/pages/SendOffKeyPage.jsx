import React from "react";
import { useState, useEffect } from "react";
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
import useApi from "../hook/useApi";

const SendOffKeyPage = (text) => {
  const api = useApi();
  const [sendOffs, setSendOffs] = useState([]);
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
    expensePaidBy: "",
    expenseNote: "",
  });

  const advance = Number(form.advanceGiven || 0);
  const rentBalance = Number(form.rentBalance || 0);
  const drainage = Number(form.drainage || 0);

  // tenant payable
  const tenantPayable = rentBalance + drainage;

  // remaining amount
  //const tenantCollectible = Math.max(advance - tenantPayable, 0);
  const tenantCollectible = advance - tenantPayable;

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
    fetchAllocations();
    fetchSendOffs();
  }, []);
  useEffect(() => {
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
  }, []);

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
🏠 Send Off Details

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
      console.log("Submitted");
      const payload = {
        tenantId: form.tenantId,
        tenantName: form.tenantName,
        houseNumber: form.vacantHouseNumber,
        houseLocation: form.houseLocation,
        handoverDate,
        expensePaidBy: form.expensePaidBy,
        advance,
        rentBalance,
        drainage,
        expenseNote: form.expenseNote,
        tenantPayable,
        tenantCollectible,
      };

      await api.post("/api/sendoff/create", payload);

      await fetchSendOffs();

      toast.success("Send off saved");
      setForm({
        tenantId: "",
        tenantName: "",
        vacantHouseNumber: "",
        houseLocation: "",
        advanceGiven: "",
        rentBalance: "",
        drainage: "",
        expensePaidBy: "",
      });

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
      <div className="flex-1 flex flex-col ml-64">
        <Header
          title="Sendoff key handover"
          showBack={true}
          backTo="/expense-list"
        />
        <div className="  mx-auto pl-6 pt-6 bg-white rounded-md w-full max-w-350 shadow-sm mt-2">
          <div className="grid grid-cols-2 gap-6">
            <DropDown
              label="Tenant Name"
              options={allocations.map((item) => ({
                label: item.tenantName,
                value: item._id, // Keep allocation ID for dropdown selection
              }))}
              value={form.allocationId || ""}
              onChange={(id) => {
                const selected = allocations.find((item) => item._id === id);

                if (!selected) return;

                // Use the actual tenant ID, not the allocation ID.
                const tenantId =
                  typeof selected.tenantId === "object"
                    ? selected.tenantId?._id
                    : selected.tenantId;

                console.log("SELECTED ALLOCATION:", selected);
                console.log("ALLOCATION ID:", selected._id);
                console.log("ACTUAL TENANT ID:", tenantId);

                setForm((prev) => ({
                  ...prev,
                  allocationId: selected._id,
                  tenantId: tenantId || "",
                  tenantName: selected.tenantName || "",
                  vacantHouseNumber:
                    selected.houseId?.houseNumber || selected.houseNumber || "",
                  houseLocation:
                    selected.houseLocation || selected.houseId?.city || "",
                  advanceGiven: selected.advanceAmount ?? "",
                  rentBalance: selected.rentAmount ?? "",
                }));
              }}
            />

            <div>
              <label className="text-sm text-gray-600">House Number</label>
              <input
                value={form.vacantHouseNumber || ""}
                readOnly
                className="w-full border rounded-lg p-3 mt-1 bg-gray-100"
              />
            </div>

            <div>
              <label className="text-sm text-gray-600">House Location</label>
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
                label: "Rent balance",
                key: "rentBalance",
                readOnly: true,
              },
              {
                label: "Drainage",
                key: "drainage",
              },
            ].map((field, index) => (
              <div key={`${field.key}-${index}`} className="flex flex-col m-2">
                <label className="text-sm text-gray-600">{field.label}</label>

                <input
                  value={form[field.key] || ""}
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
              </div>
            ))}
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
              className="w-full border rounded-lg p-3 mt-1"
            />
          </div>

          <div className="flex gap-4 right-15 bottom-50 absolute  ">
            <div
              onClick={handleDownloadOptions}
              className=" border-blue-400 border-2 p-2 rounded-sm hover:bg-gray-100"
            >
              <MdOutlineFileDownload color="#2696E7" size={16} />
            </div>
            <div className="border-2 border-blue-400 p-2 rounded-sm hover:bg-gray-100">
              <FaRegShareSquare
                color="#2696E7"
                size={14}
                onClick={handleShare}
              />
            </div>
          </div>

          {/* Table */}
          <div className="w-full overflow-x-auto my-10">
            <SendOffTable sendOffs={sendOffs} fetchSendOffs={fetchSendOffs} />
          </div>

          <div className="flex gap-3 justify-end mb-2">
            <Button
              text={loading ? "Saving..." : "Submit"}
              onClick={handleSubmit}
            />
            <Button text={"Share"} />
            <div className="flex justify-end pr-4 py-2">
              <button className=" group px-4 py-1.5 bg-white outline  outline-blue-400  rounded-sm text-blue-500 cursor-pointer active:scale-95 transition duration-300 hover:bg-blue-700">
                <p className="relative h-6 overflow-hidden">
                  <span className="block transition-transform duration-300 group-hover:-translate-y-full">
                    + Allocate
                  </span>
                  <span className="absolute w-full top-full left-1/2 -translate-x-1/2 block transition-transform duration-300 group-hover:-translate-y-full">
                    + Allocate
                  </span>
                </p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SendOffKeyPage;

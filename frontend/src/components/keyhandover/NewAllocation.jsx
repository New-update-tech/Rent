import React, { useEffect, useState } from "react";
import axios from "axios";
import DropDown from "../common/DropDown";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { LuDownload } from "react-icons/lu";
import { IoShareSocialSharp } from "react-icons/io5";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { useNavigate } from "react-router-dom";

const NewAllocation = () => {
  const navigate = useNavigate();

  /* ---------------- TABLE HEADERS ---------------- */
  const headers = [
    "Action",
    "Tenant",
    "Phone",
    "Members",
    "House",
    "Advance",
    "Rent",
    "Handover Date",
    "Status",
  ];

  /* ---------------- STATES ---------------- */
  const [loading, setLoading] = useState(false);
  const [houses, setHouses] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [tableData, setTableData] = useState([]); // selected tenant rows
  const [allAllocations, setAllAllocations] = useState([]); // all rows

  const [handoverDate, setHandoverDate] = useState(new Date());
  const [vacateDate, setVacateDate] = useState(null);

  const [form, setForm] = useState({
    tenantId: "",
    tenantName: "",
    phone: "",
    houseLocation: "",
    houseNumber: "",
    keyHandoverDate: "",
    totalMembers: "",
    houseId: "",
    advanceAmount: "",
    rentAmount: "",
    rentDueDay: 1,
    notes: "",
  });

  /* ---------------- HOUSE MASTER ---------------- */

  const occupiedHouseIds = allAllocations
    .filter((item) => item.status === "Active")
    .map((item) =>
      typeof item.houseId === "object" ? item.houseId?._id : item.houseId,
    )
    .filter(Boolean);
  console.log("OCCUPIED IDS:", occupiedHouseIds);
  console.log("HOUSES:", houses);
  /* ---------------- LOAD DATA ---------------- */
  useEffect(() => {
    fetchTenants();
    fetchAllocations();
    fetchHouses();
  }, []);

  const fetchTenants = async () => {
    try {
      const res = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/tenant/all",
      );
      setTenants(res.data.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchAllocations = async () => {
    try {
      const res = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/allocation/all",
      );
      setAllAllocations(res.data.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  /* ---------------- TENANT SELECT ---------------- */
  const handleTenantChange = async (val) => {
    const selected = tenants.find(
      (item) =>
        item.tenantName?.toLowerCase().trim() === val.toLowerCase().trim(),
    );

    if (!selected) return;
    console.log("👤 Selected Tenant:", selected);
    setForm((prev) => ({
      ...prev,
      tenantId: selected._id,
      tenantName: selected.tenantName,
      phone: selected.phone,
      totalMembers: selected.totalMembers || "",
    }));

    try {
      const res = await axios.get(
        `https://rentapp-api-vxdq.onrender.com/api/allocation/tenant/${selected._id}`,
      );

      setTableData(res.data.data || []);
    } catch (error) {
      setTableData([]);
    }
  };

  /* ---------------- ALLOCATE ---------------- */
  <div>
    <label className="block mb-2 font-medium">Rent Due Day</label>

    <select
      value={form.rentDueDay}
      onChange={(e) =>
        setForm({
          ...form,
          rentDueDay: Number(e.target.value),
        })
      }
      className="w-full border rounded-lg p-2"
    >
      {Array.from({ length: 31 }, (_, i) => (
        <option key={i + 1} value={i + 1}>
          {i + 1}
        </option>
      ))}
    </select>
  </div>;

  const handleAllocate = async () => {
    if (loading) return;

    try {
      setLoading(true);
      if (!form.tenantName) {
        toast.error("Enter Tenant Name");
        return;
      }

      if (!form.houseId) {
        toast.error("Select House");
        return;
      }

      const selectedHouse = houses.find((h) => h._id === form.houseId);

      const payload = {
        tenantId: form.tenantId || null, // allow manual
        tenantName: form.tenantName,
        phone: form.phone,

        houseId: form.houseId,
        houseNumber: selectedHouse.houseNumber,
        houseLocation: selectedHouse.city,

        totalMembers: Number(form.totalMembers) || 1,
        advanceAmount:
          Number(String(form.advanceAmount).replace(/,/g, "")) || 0,
        rentAmount: Number(String(form.rentAmount).replace(/,/g, "")) || 0,
        rentDueDay: Number(form.rentDueDay),
        keyHandoverDate: handoverDate || new Date(),
        vacateDate: vacateDate || null,
        notes: form.notes || "",
      };

      console.log("🚀 PAYLOAD:", payload); // DEBUG

      await axios.post(
        "https://rentapp-api-vxdq.onrender.com/api/allocation/add",
        payload,
      );

      toast.success("Allocation Added", {
        id: "allocation-success",
      });
      navigate("/allocations");

      fetchAllocations(); // refresh
    } catch (error) {
      console.log(error.response?.data);
      toast.error(error.response?.data?.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  const fetchHouses = async () => {
    try {
      const res = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/house/list",
      );
      setHouses(res.data.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  /* ---------------- VACATE ---------------- */
  const markVacated = async (id) => {
    try {
      await axios.put(
        `https://rentapp-api-vxdq.onrender.com/api/allocation/vacate/${id}`,
      );

      toast.success("Tenant Vacated");

      fetchAllocations();

      const res = await axios.get(
        `https://rentapp-api-vxdq.onrender.com/api/allocation/tenant/${form.tenantId}`,
      );

      setTableData(res.data.data || []);
    } catch (error) {
      toast.error("Failed to vacate");
    }
  };

  /* ---------------- DOWNLOAD ---------------- */
  const handleDownload = () => {
    const ws = XLSX.utils.json_to_sheet(tableData);
    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, "Allocation");

    const buffer = XLSX.write(wb, {
      bookType: "xlsx",
      type: "array",
    });

    const file = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(file, "Allocation.xlsx");
  };

  /* ---------------- SHARE ---------------- */
  const handleShare = () => {
    const text = tableData
      .map(
        (item) =>
          `${item.tenantName} | House ${item.houseNumber} | ₹${item.rentAmount}`,
      )
      .join("\n");

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  const filteredHouses = houses.filter(
    (house) =>
      !form.houseLocation ||
      house.area === form.houseLocation ||
      house.city === form.houseLocation,
  );

  const formatDate = (date) => {
    if (!date) return "";

    const d = new Date(date);

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();

    return `${day}/${month}/${year}`;
  };

  /* ---------------- UI ---------------- */
  return (
    <div className="mx-auto p-6 bg-white rounded-md w-full max-w-7xl shadow-sm my-4">
      {/* FORM */}
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="text-sm text-gray-600">Tenant Name</label>

          <input
            list="tenantList"
            value={form.tenantName}
            onChange={(e) => handleTenantChange(e.target.value)}
            className="w-full border rounded-lg p-3 mt-1"
          />

          <datalist id="tenantList">
            {tenants.map((t) => (
              <option key={t._id} value={t.tenantName} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="text-sm text-gray-600">Phone number</label>
          <input
            value={form.phone}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, phone: e.target.value }))
            }
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>

        <div>
          <label className="text-sm text-gray-600">Total Members</label>
          <input
            value={form.totalMembers}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                totalMembers: e.target.value,
              }))
            }
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>

        <DropDown
          label="House Location"
          options={[
            ...new Set(
              houses
                .map((house) => house.area || house.city || house.location)
                .filter(Boolean),
            ),
          ]}
          value={form.houseLocation}
          onChange={(val) =>
            setForm((prev) => ({
              ...prev,
              houseLocation: val,
              houseId: "", // reset house when location changes
            }))
          }
        />

        <DropDown
          label="House"
          options={filteredHouses.map((house) => ({
            label: occupiedHouseIds.includes(house._id)
              ? `${house.houseNumber} ❌ Occupied`
              : `${house.houseNumber} ✅ Available`,

            value: house._id,

            disabled: occupiedHouseIds.includes(house._id),
          }))}
          value={form.houseId}
          onChange={(val) => {
            const selectedHouse = filteredHouses.find(
              (h) => String(h._id) === String(val),
            );

            if (!selectedHouse) return;

            if (occupiedHouseIds.includes(selectedHouse._id)) {
              toast.error("🏠 House already occupied");
              return;
            }
            console.log("🏠 Selected House:", selectedHouse);
            console.log("ADVANCE:", selectedHouse.advance);
            console.log("RENT:", selectedHouse.rentAmount);
            console.log("FORM BEFORE:", form);
            setForm((form) => ({
              ...form,
              houseId: selectedHouse._id,
              houseNumber: selectedHouse.houseNumber,
              houseLocation: selectedHouse.area || selectedHouse.city,
              advanceAmount: selectedHouse.advance || "",
              rentAmount: selectedHouse.rentAmount || "",
            }));
            setTimeout(() => {
              console.log("FORM AFTER:", form);
            }, 1000);
          }}
        />

        <div>
          <label className="text-sm text-gray-600">Advance Amount</label>
          <input
            value={form.advanceAmount}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, advanceAmount: e.target.value }))
            }
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>

        <div>
          <label className="text-sm text-gray-600">Rent Amount</label>
          <input
            value={form.rentAmount}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, rentAmount: e.target.value }))
            }
            className="w-full border rounded-lg p-3 mt-1"
          />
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

        <div>
          <label className="text-sm text-gray-600">Vacate Date</label>
          <DatePicker
            selected={vacateDate}
            onChange={(date) => setVacateDate(date)}
            dateFormat="dd/MM/yyyy"
            isClearable
            placeholderText="Optional"
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>

        <div className="col-span-2">
          <label className="text-sm text-gray-600">Notes</label>
          <textarea
            rows="3"
            value={form.notes}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, notes: e.target.value }))
            }
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>
      </div>

      {/* BUTTON */}
      <div className="flex justify-end mt-4">
        <button
          disabled={loading}
          onClick={handleAllocate}
          className="px-6 py-2 border border-blue-400 rounded-md text-blue-500 hover:bg-blue-500 hover:text-white"
        >
          {loading ? "Allocating..." : "+ Allocate"}
        </button>
      </div>
    </div>
  );
};

export default NewAllocation;

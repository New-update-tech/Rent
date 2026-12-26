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
import { useAuth } from "@clerk/clerk-react";
import useApi from "../../hook/useApi";

const allowsMultipleTenants = (house) => {
  const suitability = String(house.suitableFor || "")
    .trim()
    .toLowerCase();

  return (
    suitability.includes("bachelor") ||
    suitability.includes("bachelorette") ||
    suitability.includes("shared") ||
    suitability.includes("group living")
  );
};

const getHouseCapacityInfo = (house) => {
  const shared = allowsMultipleTenants(house);
  const occupied = Number(house.occupiedSlots ?? house.activeTenantCount ?? 0);
  const capacity =
    house.capacity != null && Number(house.capacity) >= 1
      ? Number(house.capacity)
      : shared
        ? null
        : 1;
  const vacant =
    capacity !== null ? Math.max(0, capacity - occupied) : null;
  const full = capacity !== null && occupied >= capacity;
  return { shared, occupied, capacity, vacant, full };
};

const NewAllocation = () => {
  const api = useApi();
  const { isLoaded, isSignedIn } = useAuth();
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
  const [updatingHouseId, setUpdatingHouseId] = useState("");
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

  const selectedTenant = tenants.find(
    (tenant) => String(tenant._id) === String(form.tenantId),
  );

  // /* ---------------- HOUSE MASTER ---------------- */

  // const occupiedHouseIds = allAllocations
  //   .filter((item) => item.status === "Active")
  //   .map((item) =>
  //     typeof item.houseId === "object" ? item.houseId?._id : item.houseId,
  //   )
  //   .filter(Boolean);
  // console.log("OCCUPIED IDS:", occupiedHouseIds);
  // console.log("HOUSES:", houses);
  /* ---------------- LOAD DATA ---------------- */
  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    fetchTenants();
    fetchAllocations();
    fetchHouses();
  }, [isLoaded, isSignedIn]);

  const fetchTenants = async () => {
    try {
      console.log("Fetching tenants from API");
      const res = await api.get("/api/tenant/all");
      setTenants(res.data.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchAllocations = async () => {
    try {
      const res = await api.get("/api/allocation/all");
      setAllAllocations(res.data.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  /* ---------------- TENANT SELECT ---------------- */
  const handleTenantChange = async (tenantId) => {
    // Manual entry is still supported.
    if (!tenantId || tenantId === "__manual__") {
      setForm((prev) => ({
        ...prev,
        tenantId: "",
        tenantName: "",
        phone: "",
        totalMembers: "",
      }));

      setTableData([]);
      return;
    }

    const selected = tenants.find(
      (item) => String(item._id) === String(tenantId),
    );

    if (!selected) {
      toast.error("Selected tenant could not be found.");
      return;
    }

    console.log("Selected tenant:", selected);

    setForm((prev) => ({
      ...prev,
      tenantId: selected._id,
      tenantName: selected.tenantName || "",
      phone: selected.phone || "",
      totalMembers: selected.totalMembers ?? "",
    }));

    try {
      const res = await api.get(`/api/allocation/tenant/${selected._id}`);

      setTableData(res.data.data || []);
    } catch (error) {
      console.error(
        "Failed to load tenant allocations:",
        error.response?.data || error.message,
      );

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

      await api.post("/api/allocation/add", payload);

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
      const res = await api.get("/api/allocation/houses-status");
      setHouses(res.data.data || []);
    } catch (error) {
      console.error(
        "Failed to fetch house statuses:",
        error.response?.data || error.message,
      );

      toast.error("Unable to load house availability.");
    }
  };

  /* ---------------- VACATE ---------------- */
  const markVacated = async (id) => {
    try {
      await api.put(`/api/allocation/vacate/${id}`);

      toast.success("Tenant Vacated");

      fetchAllocations();

      const res = await api.get(`/api/allocation/tenant/${form.tenantId}`);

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

  const handleToggleAllocation = async (house) => {
    const currentlyClosed = house.allocationClosed === true;
    const nextClosed = !currentlyClosed;

    try {
      setUpdatingHouseId(house._id);

      await api.patch(`/api/allocation/house/${house._id}/allocation-status`, {
        closed: nextClosed,
      });

      toast.success(
        nextClosed
          ? "New allocations closed for this house."
          : "Allocations reopened for this house.",
      );

      await fetchHouses();
    } catch (error) {
      console.error(
        "Failed to update allocation status:",
        error.response?.data || error.message,
      );

      toast.error(
        error.response?.data?.message || "Could not update allocation status.",
      );
    } finally {
      setUpdatingHouseId("");
    }
  };

  const occupiedTenantIds = new Set();
  const occupiedManualNames = new Set();
  allAllocations.forEach((alloc) => {
    if (alloc.status === "Active" && !alloc.isDeleted) {
      const allocTenantId =
        typeof alloc.tenantId === "object"
          ? alloc.tenantId?._id
          : alloc.tenantId;
      if (allocTenantId) {
        occupiedTenantIds.add(String(allocTenantId));
      } else if (alloc.tenantName) {
        occupiedManualNames.add(String(alloc.tenantName).trim().toLowerCase());
      }
    }
  });

  // Only show unoccupied tenants in Key Handover dropdown
  const availableTenants = tenants.filter(
    (tenant) =>
      !occupiedTenantIds.has(String(tenant._id)) &&
      !occupiedManualNames.has(
        String(tenant.tenantName || "").trim().toLowerCase(),
      ),
  );

  /* ---------------- UI ---------------- */
  return (
    <div className="mx-auto p-6 bg-white rounded-md w-full max-w-7xl shadow-sm my-4">
      {/* FORM */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="allocationTenant" className="text-sm text-gray-600">
            Select Tenant
          </label>

          <select
            id="allocationTenant"
            value={form.tenantId || "__manual__"}
            onChange={(e) => handleTenantChange(e.target.value)}
            className="w-full border rounded-lg p-3 mt-1 bg-white"
          >
            <option value="__manual__">Manual entry</option>

            {availableTenants.map((tenant) => (
              <option key={tenant._id} value={tenant._id}>
                {tenant.tenantName}
                {tenant.phone ? ` — ${tenant.phone}` : ""}
              </option>
            ))}
          </select>

          {tenants.length > 0 && availableTenants.length === 0 && (
            <p className="mt-1 text-xs text-amber-600">
              All existing tenants are currently allocated.
            </p>
          )}

          {!form.tenantId && (
            <input
              type="text"
              value={form.tenantName}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  tenantName: e.target.value,
                }))
              }
              placeholder="Enter tenant name"
              className="w-full border rounded-lg p-3 mt-3"
            />
          )}
        </div>

        {form.tenantId && (
          <div className="md:col-span-2 flex items-center gap-4 rounded-xl border p-4">
            <div className="w-20 h-20 rounded-full overflow-hidden border bg-gray-50 flex items-center justify-center shrink-0">
              {selectedTenant?.photoFile ? (
                <img
                  src={selectedTenant.photoFile}
                  alt={selectedTenant?.tenantName || "Tenant"}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <span className="text-xs text-gray-500 text-center px-2">
                  No photo
                </span>
              )}
            </div>

            <div>
              <p className="font-semibold text-gray-800">
                {selectedTenant?.tenantName || form.tenantName}
              </p>

              <p className="text-sm text-gray-600">
                {selectedTenant?.phone || "Phone number not provided"}
              </p>

              <p className="text-xs text-gray-500 mt-1">Tenant profile</p>
            </div>
          </div>
        )}

        <div>
          <label className="text-sm text-gray-600">Phone Number</label>

          <input
            type="tel"
            value={form.phone}
            readOnly={Boolean(form.tenantId)}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                phone: e.target.value,
              }))
            }
            placeholder="Tenant phone number"
            className={`w-full border rounded-lg p-3 mt-1 ${
              form.tenantId ? "bg-gray-100" : "bg-white"
            }`}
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
          label="Property Location"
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
          label="Property"
          options={filteredHouses.map((house) => {
            const { shared, occupied, capacity, vacant, full } =
              getHouseCapacityInfo(house);
            const closed = house.allocationClosed === true;
            const occupiedSingle = !shared && house.status === "occupied";
            const blocked = closed || occupiedSingle || (shared && full);

            let availabilityLabel;

            if (closed) {
              availabilityLabel = "Allocation Closed";
            } else if (shared) {
              availabilityLabel =
                capacity !== null
                  ? `${occupied}/${capacity} occupied · ${vacant} vacant${full ? " (Full)" : ""}`
                  : `${occupied} tenant(s) - Shared`;
            } else if (occupiedSingle) {
              availabilityLabel = "Occupied";
            } else {
              availabilityLabel = "Available";
            }

            return {
              label: `${house.houseNumber} — ${availabilityLabel}`,
              value: house._id,
              disabled: blocked,
            };
          })}
          value={form.houseId}
          onChange={(val) => {
            const selectedHouse = filteredHouses.find(
              (house) => String(house._id) === String(val),
            );

            if (!selectedHouse) return;

            const { shared, capacity, full } =
              getHouseCapacityInfo(selectedHouse);
            const closed = selectedHouse.allocationClosed === true;
            const occupied = !shared && selectedHouse.status === "occupied";

            if (closed) {
              toast.error("Allocation is closed for this house.");
              return;
            }

            if (shared && full) {
              toast.error(
                `This shared property has reached its maximum capacity of ${capacity}.`,
              );
              return;
            }

            if (occupied) {
              toast.error("This regular house already has an active tenant.");
              return;
            }

            setForm((prev) => ({
              ...prev,
              houseId: selectedHouse._id,
              houseNumber: selectedHouse.houseNumber,
              houseLocation: selectedHouse.area || selectedHouse.city || "",
              advanceAmount: selectedHouse.advance || "",
              rentAmount: selectedHouse.rentAmount || "",
            }));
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

        <div className="md:col-span-2">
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

      {/* OWNER: CLOSE OR REOPEN HOUSE ALLOCATION */}
      <div className="mt-6 border rounded-xl p-4">
        <h3 className="font-semibold text-gray-800 mb-3">
          Manage Property Availability
        </h3>

        <div className="space-y-3">
          {houses.map((house) => {
            const closed = house.allocationClosed === true;
            const { shared, occupied, capacity, vacant } =
              getHouseCapacityInfo(house);

            return (
              <div
                key={house._id}
                className="flex flex-col sm:flex-row sm:items-center
                     justify-between gap-3 border rounded-lg p-3"
              >
                <div>
                  <p className="font-medium">House {house.houseNumber}</p>

                  <p className="text-sm text-gray-600">
                    {house.city || house.area || "Location not provided"}
                    {" · "}
                    {shared ? "Shared accommodation" : "Regular house"}
                    {" · "}
                    {shared && capacity !== null
                      ? `${occupied} occupied, ${vacant} vacant (capacity ${capacity})`
                      : `${occupied} active tenant(s)`}
                  </p>

                  <p
                    className={
                      closed ? "text-red-600 text-sm" : "text-green-700 text-sm"
                    }
                  >
                    {closed ? "Allocation closed" : "Allocation open"}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={updatingHouseId === house._id}
                  onClick={() => handleToggleAllocation(house)}
                  className={`px-4 py-2 rounded-lg text-white disabled:opacity-50 ${
                    closed
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {updatingHouseId === house._id
                    ? "Updating..."
                    : closed
                      ? "Reopen Allocation"
                      : "Close Allocation"}
                </button>
              </div>
            );
          })}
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

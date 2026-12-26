import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import { FiEdit, FiTrash2, FiSave, FiX } from "react-icons/fi";
import useApi from "../../hook/useApi";

const headers = [
  "Property No",
  "Location",
  "Date",
  "Expense",
  "Amount",
  "Tenant name",
  "Paid by",
  "Status",
  "Edit",
  "Delete",
];

const normalizeKey = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const normalizePaidBy = (value) => {
  const lower = normalizeKey(value);
  if (lower === "owner") return "Owner";
  if (lower === "tenant") return "Tenant";
  return value || "";
};

const normalizeStatus = (value) =>
  normalizeKey(value) === "paid" ? "Paid" : "Not Paid";

const ExpenseList = () => {
  const api = useApi();
  const { isLoaded, isSignedIn } = useAuth();
  const tableContainerRef = useRef(null);
  const newHouseNoInputRef = useRef(null);

  const [expenseData, setExpenseData] = useState([]);
  const [houses, setHouses] = useState([]);
  const [form, setForm] = useState({
    state: "",
    district: "",
    houseLocation: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const [addingNew, setAddingNew] = useState(false);

  const [newForm, setNewForm] = useState({
    houseNumber: "",
    houseLocation: "",
    handoverDate: "",
    expenseNote: "",
    drainage: "",
    tenantName: "",
    expensePaidBy: "Owner",
    status: "Not Paid",
  });

  const fetchExpenseData = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;

    try {
      setLoading(true);

      const [expenseResult, houseResult] = await Promise.allSettled([
        api.get("/api/sendoff/all"),
        api.get("/api/house/list"),
      ]);

      if (expenseResult.status === "fulfilled") {
        const records = expenseResult.value.data?.data;

        if (!Array.isArray(records)) {
          console.error(
            "Expected an array at response.data.data",
            expenseResult.value.data,
          );
          setExpenseData([]);
        } else {
          setExpenseData(records);
        }
      } else {
        console.error(
          "Maintenance Fetch Error:",
          expenseResult.reason?.response?.data || expenseResult.reason?.message,
        );
        setExpenseData([]);
        alert("Failed to fetch maintenance records. Check the API URL.");
      }

      if (houseResult.status === "fulfilled") {
        const houseRecords = houseResult.value.data?.data;
        setHouses(Array.isArray(houseRecords) ? houseRecords : []);
      } else {
        console.error(
          "Houses Fetch Error:",
          houseResult.reason?.response?.data || houseResult.reason?.message,
        );
        setHouses([]);
      }
    } finally {
      setLoading(false);
    }
  }, [api, isLoaded, isSignedIn]);

  useEffect(() => {
    fetchExpenseData();
  }, [fetchExpenseData]);

  useEffect(() => {
    if (addingNew) {
      tableContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      newHouseNoInputRef.current?.focus();
    }
  }, [addingNew]);

  const handleNewChange = (e) => {
    const { name, value } = e.target;

    setNewForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const cancelNewRow = () => {
    setAddingNew(false);
    setNewForm({
      houseNumber: "",
      houseLocation: "",
      handoverDate: "",
      expenseNote: "",
      drainage: "",
      tenantName: "",
      expensePaidBy: "Owner",
      status: "Not Paid",
    });
  };

  const handleCreateMaintenance = async () => {
    if (saving) return;

    if (
      !newForm.houseNumber.trim() ||
      !newForm.handoverDate ||
      !newForm.expenseNote.trim() ||
      !newForm.tenantName.trim() ||
      !newForm.expensePaidBy.trim() ||
      newForm.drainage === "" ||
      !Number.isFinite(Number(newForm.drainage)) ||
      Number(newForm.drainage) < 0
    ) {
      alert("Please fill in all fields with valid values.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        houseNumber: newForm.houseNumber.trim(),
        houseLocation: newForm.houseLocation.trim(),
        handoverDate: newForm.handoverDate,
        expenseNote: newForm.expenseNote.trim(),
        drainage: Number(newForm.drainage),
        tenantName: newForm.tenantName.trim(),
        expensePaidBy: newForm.expensePaidBy.trim(),
        status: normalizeStatus(newForm.status),
      };

      const response = await api.post("/api/sendoff/create", payload);

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Failed to create maintenance record",
        );
      }

      setAddingNew(false);
      setNewForm({
        houseNumber: "",
        houseLocation: "",
        handoverDate: "",
        expenseNote: "",
        drainage: "",
        tenantName: "",
        expensePaidBy: "Owner",
        status: "Not Paid",
      });

      await fetchExpenseData();
      alert("Maintenance record added successfully.");
    } catch (error) {
      console.error(
        "Create Maintenance Error:",
        error.response?.data || error.message,
      );

      alert(
        error.response?.data?.message ||
          error.message ||
          "Failed to add maintenance record.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Start editing a row
  const handleEdit = (item) => {
    setEditingId(item._id);

    setEditForm({
      houseNumber: item.houseNumber ?? "",
      houseLocation: item.houseLocation ?? "",
      handoverDate: item.handoverDate
        ? new Date(item.handoverDate).toISOString().slice(0, 10)
        : "",
      expenseNote: item.expenseNote ?? "",
      drainage: item.drainage ?? 0,
      tenantName: item.tenantName ?? "",
      expensePaidBy: normalizePaidBy(item.expensePaidBy),
      status: normalizeStatus(item.status),
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save changes to the backend
  const handleSave = async (id) => {
    try {
      setSaving(true);

      const payload = {
        ...editForm,
        drainage: Number(editForm.drainage),
      };

      if (
        !editForm.houseNumber.trim() ||
        !editForm.expenseNote.trim() ||
        !editForm.handoverDate ||
        !Number.isFinite(payload.drainage) ||
        payload.drainage < 0
      ) {
        alert("Please enter valid house, date, expense and amount details.");
        return;
      }

      // Assumes your backend supports PUT /api/sendoff/:id.
      await api.put(`/api/sendoff/update/${id}`, payload);

      setEditingId(null);
      setEditForm({});
      await fetchExpenseData();

      alert("Maintenance record updated successfully.");
    } catch (error) {
      console.error("Update Error:", error.response?.data || error.message);
      alert(
        error.response?.data?.message ||
          "Failed to update maintenance record. Check your backend route.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete a single row
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this maintenance record?",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/api/sendoff/delete/${id}`);

      setExpenseData((prev) => prev.filter((item) => item._id !== id));

      if (editingId === id) {
        setEditingId(null);
        setEditForm({});
      }

      alert("Maintenance record deleted successfully.");
    } catch (error) {
      console.error("Delete Error:", error.response?.data || error.message);
      alert(
        error.response?.data?.message ||
          "Failed to delete maintenance record. Check your backend route.",
      );
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const houseByNumber = useMemo(() => {
    const map = new Map();
    houses.forEach((house) => {
      const key = normalizeKey(house.houseNumber);
      if (key) map.set(key, house);
    });
    return map;
  }, [houses]);

  const enrichedExpenses = useMemo(
    () =>
      expenseData.map((item) => {
        const matchedHouse = houseByNumber.get(normalizeKey(item.houseNumber));
        return {
          ...item,
          resolvedState: item.state || matchedHouse?.state || "",
          resolvedDistrict: item.district || matchedHouse?.district || "",
        };
      }),
    [expenseData, houseByNumber],
  );

  const stateOptions = useMemo(
    () =>
      [
        ...new Set(
          [
            ...houses.map((house) => house.state),
            ...enrichedExpenses.map((item) => item.resolvedState),
          ]
            .map((value) => String(value || "").trim())
            .filter(Boolean),
        ),
      ].sort(),
    [houses, enrichedExpenses],
  );

  const districtOptions = useMemo(
    () =>
      [
        ...new Set(
          [
            ...houses
              .filter(
                (house) =>
                  !form.state ||
                  normalizeKey(house.state) === normalizeKey(form.state),
              )
              .map((house) => house.district),
            ...enrichedExpenses
              .filter(
                (item) =>
                  !form.state ||
                  normalizeKey(item.resolvedState) === normalizeKey(form.state),
              )
              .map((item) => item.resolvedDistrict),
          ]
            .map((value) => String(value || "").trim())
            .filter(Boolean),
        ),
      ].sort(),
    [houses, enrichedExpenses, form.state],
  );

  const locationOptions = useMemo(
    () =>
      [
        ...new Set(
          enrichedExpenses
            .filter(
              (item) =>
                (!form.state ||
                  normalizeKey(item.resolvedState) ===
                    normalizeKey(form.state)) &&
                (!form.district ||
                  normalizeKey(item.resolvedDistrict) ===
                    normalizeKey(form.district)),
            )
            .map((item) => String(item.houseLocation || "").trim())
            .filter(Boolean),
        ),
      ].sort(),
    [enrichedExpenses, form.state, form.district],
  );

  const filteredExpenses = enrichedExpenses.filter((item) => {
    const matchesState =
      !form.state ||
      normalizeKey(item.resolvedState) === normalizeKey(form.state);
    const matchesDistrict =
      !form.district ||
      normalizeKey(item.resolvedDistrict) === normalizeKey(form.district);
    const matchesLocation =
      !form.houseLocation ||
      normalizeKey(item.houseLocation) === normalizeKey(form.houseLocation);
    return matchesState && matchesDistrict && matchesLocation;
  });

  const hasActiveFilters = Boolean(
    form.state || form.district || form.houseLocation,
  );

  const getStatus = (item) => normalizeStatus(item.status);

  const getStatusClass = (item) =>
    getStatus(item) === "Paid"
      ? "bg-green-100 text-green-700"
      : "bg-red-100 text-red-700";

  const renderPaidBySelect = (name, value, onChange) => {
    const normalized = normalizePaidBy(value);
    const hasCustomValue =
      normalized && normalized !== "Owner" && normalized !== "Tenant";

    return (
      <select
        name={name}
        value={normalized}
        onChange={onChange}
        className="w-full min-w-28 rounded border border-blue-300 bg-white px-2 py-1 outline-none focus:ring-2 focus:ring-blue-300"
      >
        <option value="">Select</option>
        <option value="Owner">Owner</option>
        <option value="Tenant">Tenant</option>
        {hasCustomValue && <option value={normalized}>{normalized}</option>}
      </select>
    );
  };

  const renderStatusSelect = (name, value, onChange) => (
    <select
      name={name}
      value={normalizeStatus(value)}
      onChange={onChange}
      className="w-full min-w-28 rounded border border-blue-300 bg-white px-2 py-1 outline-none focus:ring-2 focus:ring-blue-300"
    >
      <option value="Paid">Paid</option>
      <option value="Not Paid">Not Paid</option>
    </select>
  );

  const summaryStats = useMemo(() => {
    const getAmount = (item) =>
      Number(item.totalDeductions || item.drainage || 0);

    const totalAmount = filteredExpenses.reduce(
      (sum, item) => sum + getAmount(item),
      0,
    );
    const paidItems = filteredExpenses.filter(
      (item) => normalizeStatus(item.status) === "Paid",
    );
    const notPaidItems = filteredExpenses.filter(
      (item) => normalizeStatus(item.status) !== "Paid",
    );
    const ownerItems = filteredExpenses.filter(
      (item) => normalizePaidBy(item.expensePaidBy) === "Owner",
    );
    const tenantItems = filteredExpenses.filter(
      (item) => normalizePaidBy(item.expensePaidBy) === "Tenant",
    );

    return {
      totalCount: filteredExpenses.length,
      totalAmount,
      paidCount: paidItems.length,
      paidAmount: paidItems.reduce((sum, item) => sum + getAmount(item), 0),
      notPaidCount: notPaidItems.length,
      notPaidAmount: notPaidItems.reduce(
        (sum, item) => sum + getAmount(item),
        0,
      ),
      ownerCount: ownerItems.length,
      ownerAmount: ownerItems.reduce((sum, item) => sum + getAmount(item), 0),
      tenantCount: tenantItems.length,
      tenantAmount: tenantItems.reduce((sum, item) => sum + getAmount(item), 0),
    };
  }, [filteredExpenses]);

  const renderInput = (name, type = "text") => (
    <input
      name={name}
      type={type}
      value={editForm[name] ?? ""}
      onChange={handleChange}
      min={type === "number" ? "0" : undefined}
      step={type === "number" ? "0.01" : undefined}
      className="w-full min-w-24 rounded border border-blue-300 px-2 py-1 outline-none focus:ring-2 focus:ring-blue-300"
    />
  );

  return (
    <div className="space-y-4">
      {/* Dynamic Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 shadow-sm">
          <p className="text-xs font-medium text-blue-700">Total Expenses</p>
          <p className="mt-1 text-2xl font-bold text-gray-800">
            ₹{summaryStats.totalAmount.toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-xs text-gray-600">
            {summaryStats.totalCount} record(s)
          </p>
        </div>

        <div className="rounded-2xl border border-green-200 bg-green-50 p-4 shadow-sm">
          <p className="text-xs font-medium text-green-700">Paid</p>
          <p className="mt-1 text-2xl font-bold text-green-700">
            ₹{summaryStats.paidAmount.toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-xs text-gray-600">
            {summaryStats.paidCount} record(s)
          </p>
        </div>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 shadow-sm">
          <p className="text-xs font-medium text-red-700">Not Paid</p>
          <p className="mt-1 text-2xl font-bold text-red-700">
            ₹{summaryStats.notPaidAmount.toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-xs text-gray-600">
            {summaryStats.notPaidCount} record(s)
          </p>
        </div>

        <div className="rounded-2xl border border-purple-200 bg-purple-50 p-4 shadow-sm">
          <p className="text-xs font-medium text-purple-700">
            Owner vs Tenant
          </p>
          <div className="mt-1 space-y-0.5 text-sm font-semibold text-gray-800">
            <p>
              Owner: ₹{summaryStats.ownerAmount.toLocaleString("en-IN")}{" "}
              <span className="text-xs font-normal text-gray-600">
                ({summaryStats.ownerCount})
              </span>
            </p>
            <p>
              Tenant: ₹{summaryStats.tenantAmount.toLocaleString("en-IN")}{" "}
              <span className="text-xs font-normal text-gray-600">
                ({summaryStats.tenantCount})
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Collapsible State, District, and Property Location filters */}
      <div className="mb-6 bg-white p-4 sm:p-5 rounded-2xl shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 transition"
          >
            <span>Filter</span>
            {(form.state || form.district || form.houseLocation) && (
              <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">
                {[form.state, form.district, form.houseLocation].filter(Boolean).length}
              </span>
            )}
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() =>
                setForm({ state: "", district: "", houseLocation: "" })
              }
              className="text-sm text-blue-600 hover:underline"
            >
              Show all expenses
            </button>
          )}
        </div>

        {showFilters && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t pt-4">
            <div className="flex flex-col text-sm">
              <label htmlFor="expense-filter-state" className="text-sm text-gray-600 mb-1">
                State
              </label>
              <select
                id="expense-filter-state"
                value={form.state}
                onChange={(e) =>
                  setForm({
                    state: e.target.value,
                    district: "",
                    houseLocation: "",
                  })
                }
                className="w-full border rounded-lg px-3 py-2.5 bg-white"
              >
                <option value="">All</option>
                {stateOptions.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col text-sm">
              <label htmlFor="expense-filter-district" className="text-sm text-gray-600 mb-1">
                District
              </label>
              <select
                id="expense-filter-district"
                value={form.district}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    district: e.target.value,
                    houseLocation: "",
                  }))
                }
                className="w-full border rounded-lg px-3 py-2.5 bg-white"
              >
                <option value="">All</option>
                {districtOptions.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col text-sm">
              <label htmlFor="expense-filter-location" className="text-sm text-gray-600 mb-1">
                Property Location
              </label>
              <select
                id="expense-filter-location"
                value={form.houseLocation}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    houseLocation: e.target.value,
                  }))
                }
                className="w-full border rounded-lg px-3 py-2.5 bg-white"
              >
                <option value="">All</option>
                {locationOptions.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      <div
        ref={tableContainerRef}
        className="h-[65vh] overflow-auto rounded-2xl shadow-lg bg-white py-4 px-6"
      >
        <table className="w-full text-sm text-center border-collapse">
          <thead className="sticky top-0 z-20 bg-linear-to-r from-blue-500 to-indigo-500 text-white">
            <tr>
              {headers.map((head) => (
                <th
                  key={head}
                  className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {addingNew && (
              <tr className="bg-yellow-50">
                <td className="border px-3 py-2">
                  <input
                    ref={newHouseNoInputRef}
                    name="houseNumber"
                    value={newForm.houseNumber}
                    onChange={handleNewChange}
                    placeholder="House No"
                    className="w-full min-w-24 rounded border px-2 py-1"
                  />
                </td>

                <td className="border px-3 py-2">
                  <input
                    name="houseLocation"
                    value={newForm.houseLocation}
                    onChange={handleNewChange}
                    placeholder="Location"
                    className="w-full min-w-28 rounded border px-2 py-1"
                  />
                </td>

                <td className="border px-3 py-2">
                  <input
                    type="date"
                    name="handoverDate"
                    value={newForm.handoverDate}
                    onChange={handleNewChange}
                    className="w-full min-w-36 rounded border px-2 py-1"
                  />
                </td>

                <td className="border px-3 py-2">
                  <input
                    name="expenseNote"
                    value={newForm.expenseNote}
                    onChange={handleNewChange}
                    placeholder="Expense"
                    className="w-full min-w-40 rounded border px-2 py-1"
                  />
                </td>

                <td className="border px-3 py-2">
                  <input
                    type="number"
                    min="0"
                    name="drainage"
                    value={newForm.drainage}
                    onChange={handleNewChange}
                    placeholder="Amount"
                    className="w-full min-w-24 rounded border px-2 py-1"
                  />
                </td>

                <td className="border px-3 py-2">
                  <input
                    name="tenantName"
                    value={newForm.tenantName}
                    onChange={handleNewChange}
                    placeholder="Tenant name"
                    className="w-full min-w-36 rounded border px-2 py-1"
                  />
                </td>

                <td className="border px-3 py-2">
                  {renderPaidBySelect(
                    "expensePaidBy",
                    newForm.expensePaidBy,
                    handleNewChange,
                  )}
                </td>

                <td className="border px-3 py-2">
                  {renderStatusSelect("status", newForm.status, handleNewChange)}
                </td>

                <td className="border px-3 py-2">
                  <div className="flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleCreateMaintenance()}
                      disabled={saving}
                      title="Save new maintenance"
                      className="text-green-600 disabled:opacity-50"
                    >
                      <FiSave size={18} />
                    </button>

                    <button
                      type="button"
                      onClick={cancelNewRow}
                      title="Cancel"
                      className="text-gray-600"
                    >
                      <FiX size={18} />
                    </button>
                  </div>
                </td>

                <td className="border px-3 py-2">—</td>
              </tr>
            )}
            {loading ? (
              <tr>
                <td colSpan={headers.length} className="py-8">
                  Loading maintenance records...
                </td>
              </tr>
            ) : filteredExpenses.length === 0 ? (
              <tr>
                <td colSpan={headers.length} className="py-8 text-gray-500">
                  No maintenance records found.
                </td>
              </tr>
            ) : (
              filteredExpenses.map((item) => {
                const isEditing = editingId === item._id;

                return (
                  <tr key={item._id} className="bg-white hover:bg-blue-50">
                    <td className="border px-3 py-2 min-w-28">
                      {isEditing
                        ? renderInput("houseNumber")
                        : item.houseNumber}
                    </td>

                    <td className="border px-3 py-2 min-w-28">
                      {isEditing
                        ? renderInput("houseLocation")
                        : item.houseLocation || "-"}
                    </td>

                    <td className="border px-3 py-2 min-w-36">
                      {isEditing
                        ? renderInput("handoverDate", "date")
                        : item.handoverDate
                          ? new Date(item.handoverDate).toLocaleDateString(
                              "en-GB",
                            )
                          : "-"}
                    </td>

                    <td className="border px-3 py-2 min-w-40">
                      {isEditing
                        ? renderInput("expenseNote")
                        : item.expenseNote}
                    </td>

                    <td className="border px-3 py-2 min-w-28">
                      {isEditing
                        ? renderInput("drainage", "number")
                        : `₹${item.drainage ?? 0}`}
                    </td>

                    <td className="border px-3 py-2 min-w-36">
                      {isEditing
                        ? renderInput("tenantName")
                        : item.tenantName || "-"}
                    </td>

                    <td className="border px-3 py-2 min-w-32">
                      {isEditing
                        ? renderPaidBySelect(
                            "expensePaidBy",
                            editForm.expensePaidBy,
                            handleChange,
                          )
                        : normalizePaidBy(item.expensePaidBy) || "-"}
                    </td>

                    <td className="border px-3 py-2 whitespace-nowrap">
                      {isEditing ? (
                        renderStatusSelect("status", editForm.status, handleChange)
                      ) : (
                        <span
                          className={`px-2 py-1 rounded text-xs ${getStatusClass(item)}`}
                        >
                          {getStatus(item)}
                        </span>
                      )}
                    </td>

                    <td className="border px-3 py-2">
                      {isEditing ? (
                        <div className="flex justify-center gap-3">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSave(item._id)}
                            title="Save changes"
                            className="text-green-600 disabled:opacity-50"
                          >
                            <FiSave size={18} />
                          </button>

                          <button
                            type="button"
                            disabled={saving}
                            onClick={cancelEdit}
                            title="Cancel editing"
                            className="text-gray-600 disabled:opacity-50"
                          >
                            <FiX size={18} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          title="Edit row"
                          className="text-blue-500 hover:text-blue-700"
                        >
                          <FiEdit size={18} />
                        </button>
                      )}
                    </td>

                    <td className="border px-3 py-2">
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        title="Delete row"
                        className="text-red-500 hover:text-red-700"
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {/* Add Maintenance Button */}
      <div className="flex justify-center py-6">
        <button
          type="button"
          onClick={() => setAddingNew(true)}
          disabled={addingNew}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow-md transition hover:bg-blue-700 disabled:opacity-50"
        >
          <span className="text-xl">+</span>
          Add Maintenance
        </button>
      </div>
    </div>
  );
};

export default ExpenseList;

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import { FiEdit, FiTrash2, FiSave, FiX } from "react-icons/fi";
import DropDown from "../common/DropDown";
import useApi from "../../hook/useApi";

const headers = [
  "House No",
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

const ExpenseList = () => {
  const api = useApi();
  const { isLoaded, isSignedIn } = useAuth();
  const tableContainerRef = useRef(null);
  const newHouseNoInputRef = useRef(null);

  const [expenseData, setExpenseData] = useState([]);
  const [form, setForm] = useState({ houseLocation: "" });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [addingNew, setAddingNew] = useState(false);

  const [newForm, setNewForm] = useState({
    houseNumber: "",
    houseLocation: "",
    handoverDate: "",
    expenseNote: "",
    drainage: "",
    tenantName: "",
    expensePaidBy: "",
  });

  const fetchExpenseData = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;

    try {
      setLoading(true);

      const response = await api.get("/api/sendoff/all");

      console.log("Maintenance API URL:", response.config?.url);
      console.log("Maintenance response:", response.data);
      console.log("Response content type:", response.headers?.["content-type"]);

      const records = response.data?.data;

      if (!Array.isArray(records)) {
        console.error("Expected an array at response.data.data", response.data);
        setExpenseData([]);
        return;
      }

      setExpenseData(records);
    } catch (error) {
      console.error(
        "Maintenance Fetch Error:",
        error.response?.data || error.message,
      );
      setExpenseData([]);
      alert("Failed to fetch maintenance records. Check the API URL.");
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
      expensePaidBy: "",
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
        expensePaidBy: "",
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
      expensePaidBy: item.expensePaidBy ?? "",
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

  // Show all records when no location is selected.
  const locationOptions = [
    ...new Set(expenseData.map((item) => item.houseLocation).filter(Boolean)),
  ];

  const filteredExpenses = form.houseLocation
    ? expenseData.filter((item) => item.houseLocation === form.houseLocation)
    : expenseData;

  const getStatus = (item) => {
    if (item.tenantCollectible > 0) return "Refund Pending";
    if (item.tenantCollectible < 0) return "Tenant Due";
    return "Settled";
  };

  const getStatusClass = (item) => {
    if (item.tenantCollectible > 0) {
      return "bg-green-100 text-green-700";
    }
    if (item.tenantCollectible < 0) {
      return "bg-red-100 text-red-700";
    }
    return "bg-yellow-100 text-yellow-700";
  };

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
      {/* Optional location filter */}
      <div className="grid grid-cols-1 mb-6 bg-white p-5 rounded-2xl shadow-lg">
        <DropDown
          label="House Location"
          options={locationOptions}
          value={form.houseLocation}
          onChange={(val) => setForm({ houseLocation: val })}
        />

        {form.houseLocation && (
          <button
            type="button"
            onClick={() => setForm({ houseLocation: "" })}
            className="mt-3 text-sm text-blue-600 hover:underline"
          >
            Show all houses
          </button>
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
                  <input
                    name="expensePaidBy"
                    value={newForm.expensePaidBy}
                    onChange={handleNewChange}
                    placeholder="Paid by"
                    className="w-full min-w-32 rounded border px-2 py-1"
                  />
                </td>

                <td className="border px-3 py-2">New</td>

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
                        ? renderInput("expensePaidBy")
                        : item.expensePaidBy || "-"}
                    </td>

                    <td className="border px-3 py-2 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 rounded text-xs ${getStatusClass(item)}`}
                      >
                        {getStatus(item)}
                      </span>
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

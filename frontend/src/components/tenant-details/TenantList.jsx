import React, { useEffect, useState } from "react";
import { Pencil, Trash2, Search, X } from "lucide-react";
import { useAuth } from "@clerk/clerk-react";
import useApi from "../../hook/useApi";

const TEXT_FIELDS = [
  ["tenantName", "Tenant Name", true],
  ["phone", "Phone Number"],
  ["relativeNumber", "Relative Phone"],
  ["houseNumber", "House Number"],
  ["doorNumber", "Door Number"],
  ["address", "Street / Address"],
  ["city", "City", true],
  ["state", "State", true],
  ["religion", "Religion"],
  ["workingLocation", "Working Location"],
  ["monthlyRent", "Monthly Rent"],
  ["totalMembers", "Total Members"],
  ["joinDate", "Join Date"],
  ["nationality", "Nationality"],
  ["maritalStatus", "Marital Status"],
];

const FILE_FIELDS = [
  ["photoFile", "Tenant Photo", "image/*"],
  ["aadharFile", "Aadhar Card", ".pdf,.jpg,.jpeg,.png"],
  ["panFile", "PAN Card", ".pdf,.jpg,.jpeg,.png"],
  ["rationFile", "Ration Card", ".pdf,.jpg,.jpeg,.png"],
  ["idFile", "Other ID Proof", ".pdf,.jpg,.jpeg,.png"],
];

const TenantList = ({ refreshRef }) => {
  const api = useApi();
  const { isLoaded, isSignedIn } = useAuth();

  const [tenants, setTenants] = useState([]);
  const [search, setSearch] = useState("");
  const [editData, setEditData] = useState(null);
  const [files, setFiles] = useState({});
  const [photoPreview, setPhotoPreview] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchTenants = async () => {
    if (!isLoaded || !isSignedIn) return;

    try {
      const res = await api.get("/api/tenant/list", {
        params: { _t: Date.now() },
        headers: { "Cache-Control": "no-cache" },
      });

      console.log("GET tenant list response:", res.data);

      const list = Array.isArray(res.data.data)
        ? res.data.data
        : Array.isArray(res.data.tenants)
          ? res.data.tenants
          : [];

      setTenants(list);
    } catch (error) {
      console.error(
        "Failed to fetch tenants:",
        error.response?.data ?? error.message,
      );
    }
  };

  useEffect(() => {
    if (refreshRef) {
      refreshRef.current = fetchTenants;
    }

    if (isLoaded && isSignedIn) fetchTenants();

    return () => {
      if (refreshRef) {
        refreshRef.current = null;
      }
    };
  }, [isLoaded, isSignedIn]);

  useEffect(() => {
    const selectedPhoto = files.photoFile;

    if (!(selectedPhoto instanceof File)) {
      setPhotoPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(selectedPhoto);
    setPhotoPreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [files.photoFile]);

  const openEditor = (tenant) => {
    setEditData({
      ...tenant,
      tenantName: tenant.tenantName ?? "",
      phone: tenant.phone ?? "",
      relativeNumber: tenant.relativeNumber ?? "",
      houseNumber: tenant.houseNumber ?? "",
      doorNumber: tenant.doorNumber ?? "",
      address: tenant.address ?? "",
      city: tenant.city ?? "",
      state: tenant.state ?? "",
      religion: tenant.religion ?? "",
      workingLocation: tenant.workingLocation ?? "",
      monthlyRent: tenant.monthlyRent ?? "",
      totalMembers: tenant.totalMembers ?? "",
      joinDate: tenant.joinDate ?? "",
      nationality: tenant.nationality ?? "",
      maritalStatus: tenant.maritalStatus ?? "",
      rentAmount: tenant.rentAmount ?? "",
      advanceAmount: tenant.advanceAmount ?? "",
    });
    setFiles({});
  };

  const changeField = (name, value) => {
    setEditData((previous) => ({ ...previous, [name]: value }));
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    if (!editData || saving) return;

    if (!isLoaded || !isSignedIn) {
      window.alert("Please sign in again before updating the tenant.");
      return;
    }

    for (const [name, label, required] of TEXT_FIELDS) {
      if (required && !String(editData[name] ?? "").trim()) {
        window.alert(`${label} is required.`);
        return;
      }
    }

    const payload = new FormData();

    // Send only fields intended for the tenant record.
    for (const [name] of TEXT_FIELDS) {
      payload.append(name, editData[name] ?? "");
    }

    // Allocation fields are handled separately by the backend.
    payload.append("rentAmount", editData.rentAmount ?? "");
    payload.append("advanceAmount", editData.advanceAmount ?? "");

    // Existing file URLs/filenames remain unchanged unless a new file is selected.
    // Append only newly selected files.
    for (const [name] of FILE_FIELDS) {
      const file = files[name];

      if (file instanceof File) {
        payload.append(name, file);
        console.log(`Selected ${name}:`, file.name, file.type, file.size);
      } else {
        console.log(`No new file selected for ${name}`);
      }
    }

    console.log("Tenant ID being updated:", editData._id);
    console.log("Photo sent in FormData:", payload.get("photoFile"));

    try {
      setSaving(true);
      const response = await api.put(`/api/tenant/${editData._id}`, payload);

      console.log("Updated tenant response:", response.data);
      console.log("Updated photo URL:", response.data.data?.photoFile);

      setEditData(null);
      setFiles({});
      await fetchTenants();

      console.log("Tenant List API response:", response.data);

      window.alert("Tenant updated successfully.");
    } catch (error) {
      console.error(
        "Failed to update tenant:",
        error.response?.data ?? error.message,
      );
      window.alert(error.response?.data?.message || "Failed to update tenant.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this tenant?")) return;

    try {
      await api.delete(`/api/tenant/${id}`);
      await fetchTenants();
    } catch (error) {
      console.error("Failed to delete tenant:", error);
      window.alert("Failed to delete tenant.");
    }
  };

  const filteredTenants = tenants.filter((tenant) =>
    (tenant.tenantName ?? "").toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h2 className="text-lg font-semibold">Tenant List</h2>

        <div className="relative w-full md:w-72">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search tenant..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      {/* Mobile Cards (390px friendly) */}
      <div className="space-y-3 md:hidden">
        {filteredTenants.length > 0 ? (
          filteredTenants.map((tenant) => {
            const isVacated =
              tenant.status === "Inactive / Vacated" ||
              tenant.allocationStatus === "Vacated";
            return (
              <div
                key={tenant._id}
                className={`rounded-xl border p-4 space-y-2.5 ${
                  isVacated
                    ? "border-gray-300 bg-gray-50"
                    : "border-gray-200 bg-white"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    {tenant.photoFile ? (
                      <img
                        src={
                          tenant.photoFile.startsWith("http")
                            ? tenant.photoFile
                            : `/uploads/${tenant.photoFile}`
                        }
                        alt={tenant.tenantName || "Tenant"}
                        className="h-11 w-11 rounded-full object-cover border shrink-0"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = "/default-avatar.png";
                        }}
                      />
                    ) : (
                      <div className="h-11 w-11 rounded-full bg-gray-200 shrink-0 flex items-center justify-center text-[10px] text-gray-500">
                        N/A
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 truncate">
                        {tenant.tenantName || "-"}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {tenant.phone || "-"} · House {tenant.houseNumber || "-"}
                      </p>
                    </div>
                  </div>
                  {isVacated && (
                    <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
                      Inactive / Vacated
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-gray-700">
                  <p className="truncate">
                    City: <strong>{tenant.city || "-"}</strong>
                  </p>
                  <p className="truncate">
                    Rent: <strong>₹{tenant.rentAmount ?? tenant.monthlyRent ?? 0}</strong>
                  </p>
                  <p className="truncate">
                    Advance: <strong>₹{tenant.advanceAmount ?? 0}</strong>
                  </p>
                  <p className="truncate">
                    Joined: <strong>{tenant.joinDate || "-"}</strong>
                  </p>
                </div>

                <div className="flex justify-end gap-2 pt-1 border-t">
                  <button
                    type="button"
                    disabled={isVacated}
                    title={
                      isVacated
                        ? "Editing disabled (Inactive / Vacated)"
                        : "Edit tenant"
                    }
                    onClick={() => !isVacated && openEditor(tenant)}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-600 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={isVacated}
                    title={
                      isVacated
                        ? "Delete disabled (Inactive / Vacated)"
                        : "Delete tenant"
                    }
                    onClick={() => !isVacated && handleDelete(tenant._id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <p className="py-8 text-center text-sm text-gray-400">
            No tenants found
          </p>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block w-full overflow-x-auto">
        <table className="min-w-350 border border-gray-300 text-center text-sm">
          <thead className="sticky top-0 z-10 bg-gray-100 text-gray-600">
            <tr>
              {[
                "Photo",
                "Tenant Name",
                "Door Number",
                "Street",
                "City",
                "State",
                "Phone",
                "Relative Phone",
                "House No",
                "Religion",
                "Working Location",
                "Monthly Rent",
                "Allocation Rent",
                "Advance",
                "Join Date",
                "Nationality",
                "Marital Status",
                "Actions",
              ].map((heading) => (
                <th key={heading} className="border px-4 py-3">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {filteredTenants.map((tenant) => (
              <tr key={tenant._id} className="border-t hover:bg-blue-50">
                <td className="border px-4 py-3">
                  {tenant.photoFile ? (
                    <img
                      key={`${tenant._id}-${tenant.photoFile}`}
                      src={tenant.photoFile}
                      alt={tenant.tenantName || "Tenant"}
                      className="mx-auto h-10 w-10 rounded-full object-cover"
                      onLoad={() => {
                        console.log(
                          "Tenant photo loaded successfully:",
                          tenant._id,
                          tenant.photoFile,
                        );
                      }}
                      onError={(event) => {
                        console.error(
                          "Tenant photo failed to load:",
                          tenant._id,
                          tenant.photoFile,
                        );

                        event.currentTarget.onerror = null;
                        event.currentTarget.src = "/default-avatar.png";
                      }}
                    />
                  ) : (
                    <span className="text-gray-400 text-xs">No photo</span>
                  )}
                </td>

                {[
                  "tenantName",
                  "doorNumber",
                  "address",
                  "city",
                  "state",
                  "phone",
                  "relativeNumber",
                  "houseNumber",
                  "religion",
                  "workingLocation",
                  "monthlyRent",
                  "rentAmount",
                  "advanceAmount",
                  "joinDate",
                  "nationality",
                  "maritalStatus",
                ].map((field) => (
                  <td key={field} className="border px-4 py-3">
                    {tenant[field] ?? ""}
                  </td>
                ))}

                <td className="border px-4 py-3">
                  {tenant.status === "Inactive / Vacated" ||
                  tenant.allocationStatus === "Vacated" ? (
                    <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold text-red-700 whitespace-nowrap">
                      Inactive / Vacated
                    </span>
                  ) : (
                    <div className="flex justify-center gap-3">
                      <button
                        type="button"
                        title="Edit tenant"
                        onClick={() => openEditor(tenant)}
                        className="text-blue-600"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        title="Delete tenant"
                        onClick={() => handleDelete(tenant._id)}
                        className="text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}

            {filteredTenants.length === 0 && (
              <tr>
                <td colSpan={18} className="py-8 text-gray-400">
                  No tenants found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3">
          <form
            onSubmit={handleUpdate}
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl sm:p-7"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Edit Tenant</h2>
              <button
                type="button"
                onClick={() => {
                  setEditData(null);
                  setFiles({});
                }}
                className="text-gray-500"
                aria-label="Close editor"
              >
                <X size={22} />
              </button>
            </div>

            <div className="mb-5 flex flex-col gap-4 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border bg-gray-50 flex items-center justify-center">
                {photoPreview || editData.photoFile ? (
                  <img
                    src={
                      photoPreview ||
                      (editData.photoFile?.startsWith("http")
                        ? editData.photoFile
                        : `/uploads/${editData.photoFile}`)
                    }
                    alt={editData.tenantName || "Tenant photo"}
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = "/default-avatar.png";
                    }}
                  />
                ) : (
                  <span className="text-xs text-gray-400">No photo</span>
                )}
              </div>

              <div className="flex-1">
                <label className="block text-sm font-medium">
                  Tenant Photo (Upload / Replace)
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) =>
                      setFiles((previous) => ({
                        ...previous,
                        photoFile: event.target.files?.[0] || null,
                      }))
                    }
                    className="mt-1 block w-full rounded-lg border p-2 text-sm font-normal"
                  />
                </label>
                <div className="mt-1 flex items-center gap-3 text-xs">
                  {files.photoFile ? (
                    <>
                      <span className="text-green-700">
                        New photo: {files.photoFile.name}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setFiles((previous) => ({
                            ...previous,
                            photoFile: null,
                          }))
                        }
                        className="text-red-600 hover:underline"
                      >
                        Remove selection
                      </button>
                    </>
                  ) : editData.photoFile ? (
                    <span className="text-gray-500">
                      Current photo saved. Choose a new image to replace it.
                    </span>
                  ) : (
                    <span className="text-gray-500">No photo uploaded.</span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {TEXT_FIELDS.map(([name, label, required]) => (
                <label key={name} className="block text-sm font-medium">
                  {label}
                  {required ? " *" : ""}
                  <input
                    type={
                      name === "joinDate"
                        ? "date"
                        : ["monthlyRent", "totalMembers"].includes(name)
                          ? "number"
                          : "text"
                    }
                    min={
                      ["monthlyRent", "totalMembers"].includes(name)
                        ? "0"
                        : undefined
                    }
                    step={name === "monthlyRent" ? "any" : "1"}
                    required={Boolean(required)}
                    value={editData[name] ?? ""}
                    onChange={(event) => changeField(name, event.target.value)}
                    className="mt-1 w-full rounded-lg border p-2.5 font-normal"
                  />
                </label>
              ))}

              <label className="block text-sm font-medium">
                Allocation Rent
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={editData.rentAmount ?? ""}
                  onChange={(event) =>
                    changeField("rentAmount", event.target.value)
                  }
                  className="mt-1 w-full rounded-lg border p-2.5 font-normal"
                />
                <span className="text-xs text-gray-500">
                  Updates the latest allocation, not monthlyRent.
                </span>
              </label>

              <label className="block text-sm font-medium">
                Advance Amount
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={editData.advanceAmount ?? ""}
                  onChange={(event) =>
                    changeField("advanceAmount", event.target.value)
                  }
                  className="mt-1 w-full rounded-lg border p-2.5 font-normal"
                />
                <span className="text-xs text-gray-500">
                  Updates the latest allocation.
                </span>
              </label>

              {FILE_FIELDS.filter(([name]) => name !== "photoFile").map(
                ([name, label, accept]) => (
                <label key={name} className="block text-sm font-medium">
                  {label}
                  <input
                    type="file"
                    accept={accept}
                    onChange={(event) =>
                      setFiles((previous) => ({
                        ...previous,
                        [name]: event.target.files?.[0] || null,
                      }))
                    }
                    className="mt-1 block w-full rounded-lg border p-2 text-sm font-normal"
                  />
                  {files[name] ? (
                    <span className="mt-1 block text-xs text-green-700">
                      New file: {files[name].name}
                    </span>
                  ) : editData[name] ? (
                    <span className="mt-1 block text-xs text-gray-500">
                      Existing file saved. Choose a new file to replace it.
                    </span>
                  ) : (
                    <span className="mt-1 block text-xs text-gray-500">
                      No file uploaded.
                    </span>
                  )}
                </label>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditData(null);
                  setFiles({});
                }}
                className="rounded-lg bg-gray-200 px-4 py-2"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-green-600 px-5 py-2 text-white disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default TenantList;

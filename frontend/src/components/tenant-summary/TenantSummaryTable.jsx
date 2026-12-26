import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import SummaryCards from "./SummaryCards";
import { FiEye, FiEdit2, FiTrash2 } from "react-icons/fi";
import DownloadMenu from "../common/DownloadMenu";
import { exportTenantExcel } from "../../utils/exportExcel";
import { exportTenantPDF } from "../../utils/exportPDF";
import { exportTenantWord } from "../../utils/exportWord";
import { useNavigate } from "react-router-dom";
import useApi from "../../hook/useApi";

const getId = (value) => {
  if (value && typeof value === "object") {
    return String(value._id ?? value.id ?? "");
  }
  return String(value ?? "");
};

const TenantSummaryTable = () => {
  const api = useApi();
  const { isLoaded, isSignedIn } = useAuth();
  const navigate = useNavigate();
  const [tenants, setTenants] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [search, setSearch] = useState("");

  const fetchData = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;

    const [tenantRes, allocationRes] = await Promise.allSettled([
      api.get("/api/tenant/all"),
      api.get("/api/allocation/all"),
    ]);

    if (tenantRes.status === "fulfilled") {
      setTenants(tenantRes.value.data?.data || []);
    } else {
      console.error("Failed to fetch tenants:", tenantRes.reason);
    }

    if (allocationRes.status === "fulfilled") {
      setAllocations(allocationRes.value.data?.data || []);
    } else {
      console.error("Failed to fetch allocations:", allocationRes.reason);
    }
  }, [api, isLoaded, isSignedIn]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Combine tenant records with active/latest allocations, including manual allocations (tenantId: null).
  const combinedTenants = useMemo(() => {
    const matchedAllocationIds = new Set();

    const tenantRows = tenants.map((tenant) => {
      const tenantId = getId(tenant._id);
      const matchingAllocations = allocations.filter((allocation) => {
        if (allocation.isDeleted) return false;
        const allocTenantId = getId(allocation.tenantId);
        if (allocTenantId && tenantId) return allocTenantId === tenantId;
        return (
          !allocTenantId &&
          String(allocation.tenantName || "")
            .trim()
            .toLowerCase() ===
            String(tenant.tenantName || "")
              .trim()
              .toLowerCase()
        );
      });

      const allocation =
        matchingAllocations.find((a) => a.status === "Active") ||
        matchingAllocations[0] ||
        null;

      matchingAllocations.forEach((a) => matchedAllocationIds.add(getId(a._id)));

      const isVacated =
        tenant.status === "Inactive / Vacated" ||
        allocation?.status === "Vacated";
      const displayStatus = isVacated
        ? "Inactive / Vacated"
        : allocation?.status || tenant.status || "Not Allocated";

      return {
        ...tenant,
        houseNumber:
          allocation?.houseId?.houseNumber ||
          allocation?.houseNumber ||
          tenant.houseNumber ||
          "",
        monthlyRent: allocation?.rentAmount ?? tenant.monthlyRent ?? 0,
        occupiedDate:
          allocation?.keyHandoverDate ||
          tenant.occupiedDate ||
          tenant.joinDate ||
          "",
        vacatedDate: allocation?.vacateDate || tenant.vacatedDate || "",
        status: displayStatus,
        isVacated,
        hasActiveAllocation: !isVacated && allocation?.status === "Active",
        isManualAllocation: false,
      };
    });

    const manualRows = allocations
      .filter(
        (allocation) =>
          !allocation.isDeleted &&
          allocation.status === "Active" &&
          !matchedAllocationIds.has(getId(allocation._id)),
      )
      .map((allocation) => ({
        _id: `allocation-${allocation._id}`,
        tenantName: allocation.tenantName || "Unnamed Tenant",
        phone: allocation.phone || "",
        houseNumber:
          allocation.houseId?.houseNumber || allocation.houseNumber || "",
        monthlyRent: allocation.rentAmount ?? 0,
        joinDate: allocation.keyHandoverDate || allocation.createdAt || "",
        status: allocation.status || "Active",
        photoFile: allocation.tenantId?.photoFile || "",
        hasActiveAllocation: true,
        isManualAllocation: true,
      }));

    return [...tenantRows, ...manualRows];
  }, [tenants, allocations]);

  const filteredTenants = combinedTenants.filter((tenant) => {
    const keyword = search.toLowerCase();

    return (
      tenant.tenantName?.toLowerCase().includes(keyword) ||
      tenant.phone?.includes(keyword) ||
      tenant.houseNumber?.toLowerCase().includes(keyword)
    );
  });

  const formatDate = (date) => {
    if (!date) return "-";

    const d = new Date(date);

    // If it's not a valid Date (e.g., already stored as "8/5/22")
    if (isNaN(d.getTime())) {
      return date;
    }

    return d.toLocaleDateString("en-GB");
  };

  const handleWord = () => {
    exportTenantWord(filteredTenants);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6">
      <SummaryCards tenants={combinedTenants} allocations={allocations} />

      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <h2 className="text-xl sm:text-2xl font-bold">Tenant Summary</h2>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search Tenant..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border rounded-xl px-4 py-2 w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <DownloadMenu
            onExcel={() => exportTenantExcel(filteredTenants)}
            onPDF={() => exportTenantPDF(filteredTenants)}
            onWord={handleWord}
            onPrint={handlePrint}
          />
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {(filteredTenants || []).length > 0 ? (
          filteredTenants.map((tenant) => (
            <div
              key={tenant._id}
              onClick={() => {
                if (!tenant.isManualAllocation) {
                  navigate(`/tenant-summary/${tenant._id}`);
                }
              }}
              className={`rounded-xl border p-4 space-y-2.5 cursor-pointer ${
                tenant.isVacated
                  ? "border-gray-300 bg-gray-50"
                  : "border-gray-200 bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  {tenant.photoFile ? (
                    <img
                      src={tenant.photoFile}
                      alt={`${tenant.tenantName || "Tenant"} profile`}
                      className="h-11 w-11 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div className="h-11 w-11 rounded-full bg-gray-200 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{tenant.tenantName}</p>
                    <p className="text-xs text-gray-500 truncate">
                      {tenant.phone || "-"} · Property {tenant.houseNumber || "-"}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    tenant.isVacated
                      ? "bg-red-100 text-red-700"
                      : tenant.status === "Notice"
                        ? "bg-yellow-100 text-yellow-700"
                        : tenant.status === "Not Allocated"
                          ? "bg-gray-100 text-gray-700"
                          : "bg-green-100 text-green-700"
                  }`}
                >
                  {tenant.status || "Active"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs text-center">
                <div className="rounded bg-white border p-1.5">
                  <p className="text-gray-500">Rent</p>
                  <p className="font-semibold text-green-700">
                    ₹{tenant.monthlyRent}
                  </p>
                </div>
                <div className="rounded bg-white border p-1.5">
                  <p className="text-gray-500">Occupied</p>
                  <p className="font-medium">
                    {formatDate(tenant.occupiedDate || tenant.joinDate)}
                  </p>
                </div>
                <div className="rounded bg-white border p-1.5">
                  <p className="text-gray-500">Vacated</p>
                  <p className="font-medium">
                    {tenant.vacatedDate ? formatDate(tenant.vacatedDate) : "-"}
                  </p>
                </div>
              </div>

              <div
                className="flex justify-end gap-2 pt-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (!tenant.isManualAllocation) {
                      navigate(`/tenant-summary/${tenant._id}`);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-100 text-blue-700 text-xs font-medium"
                >
                  <FiEye size={14} />
                  {tenant.isVacated ? "View Only" : "View"}
                </button>
                <button
                  type="button"
                  disabled={tenant.isVacated}
                  title={
                    tenant.isVacated
                      ? "Editing disabled for vacated tenant"
                      : "Edit"
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-yellow-100 text-yellow-700 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <FiEdit2 size={14} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center py-8 text-gray-500 text-sm">
            No tenants found
          </p>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="min-w-full border border-gray-300 text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3 text-left">Tenant Details</th>
              <th className="border p-3">Property No</th>
              <th className="border p-3">Monthly Rent</th>
              <th className="border p-3">Occupied Date</th>
              <th className="border p-3">Vacated Date</th>
              <th className="border p-3">Status</th>
              <th className="border p-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {(filteredTenants || []).length > 0 ? (
              filteredTenants.map((tenant) => (
                <tr
                  key={tenant._id}
                  onClick={() => {
                    if (!tenant.isManualAllocation) {
                      navigate(`/tenant-summary/${tenant._id}`);
                    }
                  }}
                  className={`cursor-pointer transition ${
                    tenant.isVacated
                      ? "bg-gray-50 text-gray-600 hover:bg-gray-100"
                      : "hover:bg-blue-50"
                  }`}
                >
                  <td className="border p-3">
                    <div className="flex items-center gap-3">
                      {tenant.photoFile ? (
                        <img
                          src={tenant.photoFile}
                          alt={`${tenant.tenantName || "Tenant"} profile`}
                          className="h-11 w-11 rounded-full object-cover"
                          onError={(e) => {
                            console.error(
                              "Tenant photo failed to load:",
                              e.currentTarget.src,
                            );
                          }}
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-full bg-gray-200" />
                      )}

                      <div>
                        <p className="font-semibold text-gray-900">
                          {tenant.tenantName}
                        </p>
                        <p className="text-xs text-gray-500">{tenant.phone}</p>
                      </div>
                    </div>
                  </td>

                  <td className="border p-3 text-center">
                    {tenant.houseNumber || "-"}
                  </td>

                  <td className="border p-3 text-center text-green-600 font-medium">
                    ₹ {tenant.monthlyRent}
                  </td>

                  <td className="border p-3 text-center">
                    {formatDate(tenant.occupiedDate || tenant.joinDate)}
                  </td>

                  <td className="border p-3 text-center">
                    {tenant.vacatedDate ? formatDate(tenant.vacatedDate) : "-"}
                  </td>

                  <td className="border p-3 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                        tenant.isVacated
                          ? "bg-red-100 text-red-700"
                          : tenant.status === "Notice"
                            ? "bg-yellow-100 text-yellow-700"
                            : tenant.status === "Not Allocated"
                              ? "bg-gray-100 text-gray-700"
                              : "bg-green-100 text-green-700"
                      }`}
                    >
                      {tenant.status || "Active"}
                    </span>
                  </td>
                  <td
                    className="border p-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex justify-center gap-2">
                      {/* View Only / View */}
                      <button
                        type="button"
                        onClick={() => {
                          if (!tenant.isManualAllocation) {
                            navigate(`/tenant-summary/${tenant._id}`);
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition text-xs font-medium"
                        title={
                          tenant.isVacated ? "View Only" : "View Details"
                        }
                      >
                        <FiEye />
                        {tenant.isVacated && <span>View Only</span>}
                      </button>

                      {/* Edit (disabled for vacated tenants) */}
                      <button
                        type="button"
                        disabled={tenant.isVacated}
                        onClick={() => {
                          if (!tenant.isVacated && !tenant.isManualAllocation) {
                            navigate("/tenant-details");
                          }
                        }}
                        className="p-2 rounded-lg bg-yellow-100 text-yellow-600 hover:bg-yellow-200 transition disabled:opacity-40 disabled:cursor-not-allowed"
                        title={
                          tenant.isVacated
                            ? "Editing disabled (Inactive / Vacated)"
                            : "Edit"
                        }
                      >
                        <FiEdit2 />
                      </button>

                      {/* Delete (disabled for vacated tenants) */}
                      <button
                        type="button"
                        disabled={tenant.isVacated}
                        className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition disabled:opacity-40 disabled:cursor-not-allowed"
                        title={
                          tenant.isVacated
                            ? "Archive record (View Only)"
                            : "Delete"
                        }
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="text-center py-8 text-gray-500">
                  No tenants found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TenantSummaryTable;

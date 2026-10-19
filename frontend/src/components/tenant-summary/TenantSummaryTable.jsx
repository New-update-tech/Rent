import React, { useEffect, useState } from "react";
import axios from "axios";
import SummaryCards from "./SummaryCards";
import { FiEye, FiEdit2, FiTrash2 } from "react-icons/fi";
import DownloadMenu from "../common/DownloadMenu";
import { exportTenantExcel } from "../../utils/exportExcel";
import { exportTenantPDF } from "../../utils/exportPDF";
import { exportTenantWord } from "../../utils/exportWord";
import { useNavigate } from "react-router-dom";
import useApi from "../../hook/useApi";

const TenantSummaryTable = () => {
  const api = useApi();
  const navigate = useNavigate();
  const [tenants, setTenants] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchTenants();
  }, []);

  const fetchTenants = async () => {
    try {
      const res = await api.get("/api/tenant/all");

      setTenants(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const filteredTenants = tenants.filter((tenant) => {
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
    <div className="bg-white rounded-2xl shadow-md p-6">
      <SummaryCards tenants={tenants} />

      {/* Heading */}
      <div className="flex justify-between items-center mb-6">
        {/* Left */}
        <h2 className="text-2xl font-bold">Tenant Summary</h2>

        {/* Right */}
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="🔍 Search Tenant..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border rounded-xl px-4 py-2 w-72 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <DownloadMenu
            onExcel={() => exportTenantExcel(filteredTenants)}
            onPDF={() => exportTenantPDF(filteredTenants)}
            onWord={handleWord}
            onPrint={handlePrint}
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3">Tenant Details</th>
              <th className="border p-3">Tenant</th>
              <th className="border p-3">House No</th>
              <th className="border p-3">Monthly Rent</th>
              <th className="border p-3">Join Date</th>
              <th className="border p-3">Status</th>
              <th className="border p-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {(filteredTenants || []).length > 0 ? (
              filteredTenants.map((tenant) => (
                <tr
                  key={tenant._id}
                  onClick={() => navigate(`/tenant-summary/${tenant._id}`)}
                  className="hover:bg-blue-50 cursor-pointer transition"
                >
                  <td className="border p-3">
                    <div className="flex items-center gap-3">
                      {tenant.photoFile ? (
                        <img
                          src={tenant.photoFile}
                          alt={`${tenant.tenantName || "Tenant"} profile`}
                          className="h-12 w-12 rounded-full object-cover"
                          onError={(e) => {
                            console.error(
                              "Tenant photo failed to load:",
                              e.currentTarget.src,
                            );
                          }}
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-gray-200" />
                      )}

                      <div>
                        <p className="font-semibold">{tenant.tenantName}</p>

                        <p className="text-sm text-gray-500">{tenant.phone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="border p-3">{tenant.tenantName}</td>

                  <td className="border p-3">{tenant.houseNumber}</td>

                  <td className="border p-3 text-green-600 font-medium">
                    ₹ {tenant.monthlyRent}
                  </td>

                  <td className="border p-3">{formatDate(tenant.joinDate)}</td>
                  <td className="border p-3 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold
                        ${
                          tenant.status === "Vacated"
                            ? "bg-red-100 text-red-700"
                            : tenant.status === "Notice"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-green-100 text-green-700"
                        }`}
                    >
                      {tenant.status || "Active"}
                    </span>
                  </td>
                  <td className="border p-3">
                    <div className="flex justify-center gap-3">
                      {/* View */}
                      <button
                        className="p-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition"
                        title="View"
                      >
                        <FiEye />
                      </button>

                      {/* Edit */}
                      <button
                        className="p-2 rounded-lg bg-yellow-100 text-yellow-600 hover:bg-yellow-200 transition"
                        title="Edit"
                      >
                        <FiEdit2 />
                      </button>

                      {/* Delete */}
                      <button
                        className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition"
                        title="Delete"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-500">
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

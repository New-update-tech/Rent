import React, { useEffect, useState } from "react";
import axios from "axios";
import { Pencil, Trash2, Search } from "lucide-react";
import { useAuth } from "@clerk/clerk-react";
import useApi from "../../hook/useApi";

const TenantList = () => {
  const api = useApi();
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const [tenants, setTenants] = useState([]);
  const [search, setSearch] = useState("");
  const [editData, setEditData] = useState(null);

  const fetchTenants = async () => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      console.error("Please sign in to view tenants.");
      return;
    }

    try {
      const token = await getToken();

      if (!token) {
        console.error("Clerk session token is missing.");
        return;
      }

      const res = await api.get("/api/tenant/list", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Cache-Control": "no-cache",
        },
        params: {
          _t: Date.now(),
        },
      });

      console.table(
        (res.data.data ?? []).map((tenant) => ({
          name: tenant.tenantName,
          id: tenant._id,
          photoFile: tenant.photoFile,
        })),
      );

      setTenants(res.data.data ?? []);
    } catch (error) {
      console.error(
        "Failed to fetch tenants:",
        error.response?.status,
        error.response?.data ?? error.message,
      );
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Delete this tenant?");
    if (!confirmDelete) return;

    await api.delete(`/api/tenant/${id}`);
    fetchTenants();
  };

  const handleUpdate = async () => {
    await api.put(`/api/tenant/${editData._id}`, editData);

    setEditData(null);
    fetchTenants();
  };

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      fetchTenants();
    }
  }, [isLoaded, isSignedIn]);

  const filteredTenants = tenants.filter((tenant) =>
    tenant.tenantName.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 mt-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-5">
        <h2 className="text-lg font-semibold">Tenant List</h2>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search
            size={16}
            className="absolute   font-semibold whitespace-nowrap-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search tenant..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="w-full overflow-x-auto ">
        <table className="min-w-225 text-sm border border-gray-300 text-center">
          <thead className="bg-gray-100 text-gray-600 sticky top-0 z-10">
            <tr>
              <th className="px-4 py-3 border border-gray-300">Photo</th>
              <th className="px-4 py-3 border border-gray-300">Tenant Name</th>
              <th className="px-4 py-3 border border-gray-300">Door Number</th>
              <th className="px-4 py-3 border border-gray-300">Street</th>
              <th className="px-4 py-3 border border-gray-300">City</th>
              <th className="px-4 py-3 border border-gray-300">State</th>

              {/* Optional details */}
              <th className="px-4 py-3 border border-gray-300">Phone</th>
              <th className="px-4 py-3 border border-gray-300">
                Relative Phone
              </th>
              <th className="px-4 py-3 border border-gray-300">House No</th>
              <th className="px-4 py-3 border border-gray-300">Religion</th>
              <th className="px-4 py-3 border border-gray-300">
                Working Location
              </th>
              <th className="px-4 py-3 border border-gray-300">Rent</th>
              <th className="px-4 py-3 border border-gray-300">Join Date</th>
              <th className="px-4 py-3 border border-gray-300">Nationality</th>
              <th className="px-4 py-3 border border-gray-300">
                Marital Status
              </th>
              <th className="px-4 py-3 border border-gray-300">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredTenants.length > 0 ? (
              filteredTenants.map((tenant, index) => (
                <tr
                  key={`${tenant._id}-${index}`}
                  className="border-t hover:bg-blue-100 transition"
                >
                  {/* Photo */}

                  {/* Photo */}

                  <td className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                    {tenant.photoFile ? (
                      <img
                        key={tenant.photoFile}
                        src={tenant.photoFile}
                        alt={tenant.tenantName || "Tenant"}
                        className="w-10 h-10 rounded-full object-cover mx-auto"
                        onError={(e) => {
                          console.error(
                            "Failed to load photo for:",
                            tenant.tenantName,
                            tenant.photoFile,
                          );
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "/default-avatar.png";
                        }}
                      />
                    ) : (
                      <span className="text-gray-400 text-xs">No photo</span>
                    )}
                  </td>

                  {/* Required details */}
                  <td className="px-4 py-3 border border-gray-300">
                    {tenant.tenantName || ""}
                  </td>

                  <td className="px-4 py-3 border border-gray-300">
                    {tenant.doorNumber || ""}
                  </td>

                  <td className="px-4 py-3 border border-gray-300">
                    {tenant.address || ""}
                  </td>

                  <td className="px-4 py-3 border border-gray-300">
                    {tenant.city || ""}
                  </td>

                  <td className="px-4 py-3 border border-gray-300">
                    {tenant.state || ""}
                  </td>

                  {/* Optional details */}
                  <td className="px-4 py-3 border border-gray-300">
                    {tenant.phone || ""}
                  </td>

                  <td className="px-4 py-3 border border-gray-300">
                    {tenant.relativeNumber || ""}
                  </td>

                  <td className="px-4 py-3 border border-gray-300">
                    {tenant.houseNumber || ""}
                  </td>

                  <td className="px-4 py-3 border border-gray-300">
                    {tenant.religion || ""}
                  </td>

                  <td className="px-4 py-3 border border-gray-300">
                    {tenant.workingLocation || ""}
                  </td>

                  <td className="px-4 py-3 border border-gray-300">
                    {tenant.monthlyRent ? `₹ ${tenant.monthlyRent}` : ""}
                  </td>

                  <td className="px-4 py-3 border border-gray-300">
                    {tenant.joinDate || ""}
                  </td>

                  <td className="px-4 py-3 border border-gray-300">
                    {tenant.nationality || ""}
                  </td>

                  <td className="px-4 py-3 border border-gray-300">
                    {tenant.maritalStatus || ""}
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        onClick={() => setEditData(tenant)}
                        className="text-blue-600 hover:scale-110 transition"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => handleDelete(tenant._id)}
                        className="text-red-600 hover:scale-110 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="16" className="text-center py-8 text-gray-400">
                  No tenants found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {editData && (
          <div className="fixed inset-0 bg-black/30 flex justify-center items-center">
            <div className="bg-white p-6 rounded-xl w-100">
              <h2 className="text-lg font-semibold mb-4">Edit Tenant</h2>

              <input
                className="border p-2 w-full mb-3"
                value={editData.tenantName}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    tenantName: e.target.value,
                  })
                }
              />

              <input
                className="border p-2 w-full mb-3"
                value={editData.phone}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    phone: e.target.value,
                  })
                }
              />

              <input
                className="border p-2 w-full mb-3"
                value={editData.city}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    city: e.target.value,
                  })
                }
              />

              <input
                className="border p-2 w-full mb-3"
                value={editData.monthlyRent}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    monthlyRent: e.target.value,
                  })
                }
              />

              <div className="flex gap-2">
                <button
                  onClick={handleUpdate}
                  className="bg-green-600 text-white px-4 py-2 rounded"
                >
                  Update
                </button>

                <button
                  onClick={() => setEditData(null)}
                  className="bg-gray-400 text-white px-4 py-2 rounded"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TenantList;

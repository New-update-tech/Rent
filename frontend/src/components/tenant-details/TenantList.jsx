// TenantList.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Pencil, Trash2, Search } from "lucide-react";

const TenantList = () => {
  const [tenants, setTenants] = useState([]);
  const [search, setSearch] = useState("");
  const [editData, setEditData] = useState(null);

  const fetchTenants = async () => {
    try {
      const res = await axios.get(
        "https://rentapp-api-vxdq.onrender.com/api/tenant/list",
      );
      console.log(res.data);
      setTenants(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Delete this tenant?");
    if (!confirmDelete) return;

    await axios.delete(
      `https://rentapp-api-vxdq.onrender.com/api/tenant/${id}`,
    );
    fetchTenants();
  };

  const handleUpdate = async () => {
    await axios.put(
      `https://rentapp-api-vxdq.onrender.com/api/tenant/${editData._id}`,
      editData,
    );

    setEditData(null);
    fetchTenants();
  };

  useEffect(() => {
    fetchTenants();
  }, []);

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
              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                Photo
              </th>

              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                Tenant Name
              </th>
              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                Phone
              </th>
              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                Relative Phone
              </th>
              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                House No
              </th>
              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                Door Number
              </th>
              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                Address
              </th>
              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                City
              </th>
              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                Religion
              </th>
              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                Working location
              </th>
              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                Rent
              </th>
              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                Join Date
              </th>
              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                Nationality
              </th>
              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                Marital Status
              </th>
              <th className="px-4 py-3 text-center border border-gray-300 font-semibold whitespace-nowrap">
                Actions
              </th>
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
                  <td className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                    <img
                      src={
                        tenant.photoFile
                          ? `https://rentapp-api-vxdq.onrender.com/uploads/${tenant.photoFile}`
                          : "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=200"
                      }
                      alt="tenant"
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  </td>

                  {/* Name */}
                  <td className="px-4 py-3 font-medium border border-gray-300 whitespace-nowrap">
                    {tenant.tenantName}
                  </td>

                  {/* Phone */}
                  <td className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                    {tenant.phone}
                  </td>

                  {/* Relative Phone */}
                  <td className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                    {tenant.relativeNumber}
                  </td>

                  {/* House */}
                  <td className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                    {tenant.houseNumber}
                  </td>

                  {/* Door */}
                  <td className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                    {tenant.doorNumber}
                  </td>

                  {/* Address */}
                  <td className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                    {tenant.address}
                  </td>

                  {/* City */}
                  <td className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                    {tenant.city}, {tenant.state}
                  </td>

                  {/* Religion */}
                  <td className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                    {tenant.religion}
                  </td>

                  {/* Address */}
                  <td className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                    {tenant.workingLocation}
                  </td>

                  {/* Rent */}
                  <td className="px-4 py-3 font-medium text-green-600 border border-gray-300 whitespace-nowrap">
                    ₹ {tenant.monthlyRent}
                  </td>

                  {/* Join Date */}
                  <td className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                    {tenant.joinDate}
                  </td>

                  {/* Religion */}
                  <td className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                    {tenant.nationality}
                  </td>

                  {/* Religion */}
                  <td className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                    {tenant.maritalStatus}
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
                <td colSpan="8" className="text-center py-8 text-gray-400">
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

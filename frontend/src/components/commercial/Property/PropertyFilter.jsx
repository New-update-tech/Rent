import React from "react";
import { useNavigate } from "react-router-dom";

const PropertyFilter = ({
  search,
  setSearch,
  propertyType,
  setPropertyType,
  status,
  setStatus,
  onReset,
  onAdd,
}) => {
  const navigate = useNavigate();
  const handleAdd = onAdd || (() => navigate("/commercial-property/add"));

  return (
    <div className="bg-white rounded-xl shadow-md p-4 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
        {/* Search */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">
            Search Property
          </label>

          <input
            type="text"
            placeholder="Search by property name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 outline-none"
          />
        </div>

        {/* Property Type */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Property Type
          </label>

          <select
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          >
            <option value="">All</option>
            <option>Office Building</option>
            <option>Retail Shop</option>
            <option>Shopping Mall</option>
            <option>Medical Center</option>
            <option>Hotel</option>
            <option>Warehouse</option>
            <option>Industrial Building</option>
            <option>Garage</option>
            <option>Farmland</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium mb-1">Status</label>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          >
            <option value="">All</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          <button
            onClick={onReset}
            className="border px-4 py-2 rounded-lg hover:bg-gray-100"
          >
            Reset
          </button>

          <button
            onClick={onAdd}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg"
          >
            + Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertyFilter;

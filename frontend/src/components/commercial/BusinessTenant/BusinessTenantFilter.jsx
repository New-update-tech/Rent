import React from "react";
import { businessTypes } from "../../../data/businessTypes";
import { industries } from "../../../data/industries";

const BusinessTenantFilter = ({
  search,
  setSearch,
  businessType,
  setBusinessType,
  industry,
  setIndustry,
  onReset,
}) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-5 mb-8">
      <div className="grid md:grid-cols-4 gap-4">
        <input
          placeholder="Search Company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg p-3"
        />

        <select
          value={businessType}
          onChange={(e) => setBusinessType(e.target.value)}
          className="border rounded-lg p-3"
        >
          <option value="">Business Type</option>

          {businessTypes.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className="border rounded-lg p-3"
        >
          <option value="">Industry</option>

          {industries.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <button onClick={onReset} className="bg-gray-500 text-white rounded-lg">
          Reset
        </button>
      </div>
    </div>
  );
};

export default BusinessTenantFilter;

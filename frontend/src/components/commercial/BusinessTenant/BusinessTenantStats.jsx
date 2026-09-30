import React from "react";

const BusinessTenantStats = ({ title, value, color }) => {
  return (
    <div className={`${color} text-white rounded-xl p-5 shadow`}>
      <h3 className="text-sm opacity-90">{title}</h3>

      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
};

export default BusinessTenantStats;

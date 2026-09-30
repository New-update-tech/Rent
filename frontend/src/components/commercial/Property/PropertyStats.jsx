import React from "react";

const PropertyStats = ({ title, value, color }) => {
  return (
    <div className={`rounded-xl shadow-md p-5 text-white ${color}`}>
      <h3 className="text-sm font-medium">{title}</h3>

      <h2 className="text-3xl font-bold mt-2">{value}</h2>
    </div>
  );
};

export default PropertyStats;

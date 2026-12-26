import React from "react";

const StatsCards = ({ filteredHouses = [] }) => {
  const totalHouses = filteredHouses.length;

  const occupied = filteredHouses.filter(
    (house) => house.status === "occupied",
  ).length;

  const vacant = filteredHouses.filter(
    (house) => house.status !== "occupied",
  ).length;

  const stats = [
    {
      label: "Total Property",
      value: totalHouses,
    },
    {
      label: "Occupied",
      value: occupied,
    },
    {
      label: "Ready to Occupy",
      value: vacant,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 px-2">
      {stats.map((item, i) => (
        <div
          key={i}
          className="bg-blue-400 text-white text-center py-3 rounded-xl shadow"
        >
          <p className="text-sm">{item.label}</p>

          <h2 className="text-2xl font-bold">{item.value}</h2>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;

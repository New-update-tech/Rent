import React from "react";

const StatsCards = () => {
  const stats = [
    { label: "Portion", value: 30 },
    { label: "Filled", value: 20 },
    { label: "Vacant", value: 10 },
  ];
  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 px-2  ">
        {stats.map((item, i) => (
          <div
            key={i}
            className="bg-blue-400 text-white text-center py-2 rounded-xl shadow hover:shadow-md transition-shadow duration-300 hover:ring-2 hover:ring-blue-400 border-transparent hover:border-blue-800 cursor-pointer"
          >
            {item.label}: {item.value}
          </div>
        ))}
      </div>
    </div>
  );
};

export default StatsCards;

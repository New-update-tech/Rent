import React from "react";

const SummaryCards = ({ tenants = [] }) => {
  const totalTenants = tenants?.length || 0;
  const totalRent = (tenants || []).reduce(
    (sum, tenant) => sum + Number(tenant.monthlyRent || 0),
    0,
  );

  const occupiedHouses = new Set(
    (tenants || []).map((tenant) => tenant.houseNumber),
  ).size;

  const activeTenants = tenants.length;

  const cards = [
    {
      title: "Total Tenants",
      value: totalTenants,
      icon: "👥",
      color: "bg-blue-50",
    },
    {
      title: "Occupied Houses",
      value: occupiedHouses,
      icon: "🏠",
      color: "bg-green-50",
    },
    {
      title: "Monthly Rent",
      value: `₹ ${totalRent.toLocaleString()}`,
      icon: "💰",
      color: "bg-yellow-50",
    },
    {
      title: "Active Tenants",
      value: activeTenants,
      icon: "📅",
      color: "bg-purple-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
      {cards.map((card) => (
        <div
          key={card.title}
          className={`${card.color} rounded-xl shadow-sm border p-5`}
        >
          <div className="text-3xl">{card.icon}</div>

          <h3 className="text-gray-500 mt-3">{card.title}</h3>

          <p className="text-3xl font-bold mt-2">{card.value}</p>
        </div>
      ))}
    </div>
  );
};

export default SummaryCards;

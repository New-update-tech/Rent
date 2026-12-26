import React from "react";

const getId = (value) => {
  if (value && typeof value === "object") {
    return String(value._id ?? value.id ?? "");
  }
  return String(value ?? "");
};

const SummaryCards = ({ tenants = [], allocations = [] }) => {
  const activeAllocations = allocations.filter(
    (allocation) => allocation.status === "Active" && !allocation.isDeleted,
  );

  const totalTenants = tenants.length;

  const occupiedHouseSet = new Set();
  if (activeAllocations.length > 0) {
    activeAllocations.forEach((allocation) => {
      const key =
        getId(allocation.houseId) ||
        String(allocation.houseNumber || "").trim();
      if (key) occupiedHouseSet.add(key);
    });
  } else {
    tenants.forEach((tenant) => {
      const houseNo = String(tenant.houseNumber || "").trim();
      if (houseNo) occupiedHouseSet.add(houseNo);
    });
  }
  const occupiedHouses = occupiedHouseSet.size;

  const totalRent =
    activeAllocations.length > 0
      ? activeAllocations.reduce(
          (sum, allocation) => sum + Number(allocation.rentAmount || 0),
          0,
        )
      : tenants.reduce(
          (sum, tenant) => sum + Number(tenant.monthlyRent || 0),
          0,
        );

  const activeTenants =
    activeAllocations.length > 0
      ? activeAllocations.length
      : tenants.filter((tenant) => tenant.status !== "Vacated").length;

  const cards = [
    {
      title: "Total Tenants",
      value: totalTenants,
      icon: "👥",
      color: "bg-blue-50",
    },
    {
      title: "Occupied Properties",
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

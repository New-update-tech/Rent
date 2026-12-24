import React from "react";

const SummaryCards = ({ payments = [] }) => {
  const totalTenants = payments.length;

  const paid = payments.filter((item) => item.status === "Paid").length;

  const partial = payments.filter((item) => item.status === "Partial").length;

  const pending = payments.filter((item) => item.status === "Pending").length;

  const overdue = payments.filter((item) => item.status === "Overdue").length;

  const collection = payments.reduce(
    (sum, item) => sum + Number(item.paidAmount || 0),
    0,
  );

  const cards = [
    {
      title: "Total Tenants",
      value: totalTenants,
      icon: "👥",
      color: "bg-blue-50",
    },
    {
      title: "Paid",
      value: paid,
      icon: "✅",
      color: "bg-green-50",
    },
    {
      title: "Partial",
      value: partial,
      icon: "🟠",
      color: "bg-orange-50",
    },
    {
      title: "Pending",
      value: pending,
      icon: "🟡",
      color: "bg-yellow-50",
    },
    {
      title: "Overdue",
      value: overdue,
      icon: "🔴",
      color: "bg-red-50",
    },
    {
      title: "Collection",
      value: `₹ ${collection.toLocaleString()}`,
      icon: "💰",
      color: "bg-purple-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
      {cards.map((card) => (
        <div
          key={card.title}
          className={`${card.color} rounded-2xl shadow-sm border p-5`}
        >
          <div className="text-4xl">{card.icon}</div>

          <h3 className="text-gray-500 mt-3">{card.title}</h3>

          <p className="text-3xl font-bold mt-2">{card.value}</p>
        </div>
      ))}
    </div>
  );
};

export default SummaryCards;

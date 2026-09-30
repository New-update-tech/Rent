import React from "react";

const Card = ({ title, value, color }) => (
  <div className={`rounded-xl p-6 text-white shadow-lg ${color}`}>
    <h3 className="text-sm opacity-90">{title}</h3>
    <h2 className="text-3xl font-bold mt-2">{value}</h2>
  </div>
);

const CommercialDashboardCards = ({ dashboard }) => {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card
        title="🏢 Companies"
        value={dashboard.totalCompanies}
        color="bg-blue-600"
      />

      <Card
        title="🏠 Properties"
        value={dashboard.totalProperties}
        color="bg-purple-600"
      />

      <Card
        title="✅ Occupied"
        value={dashboard.occupiedUnits}
        color="bg-green-600"
      />

      <Card
        title="🚪 Vacant"
        value={dashboard.vacantUnits}
        color="bg-red-500"
      />

      <Card
        title="💰 Monthly Rent"
        value={`₹${dashboard.totalMonthlyRent.toLocaleString()}`}
        color="bg-orange-500"
      />

      <Card
        title="💵 Collected"
        value={`₹${dashboard.totalCollected.toLocaleString()}`}
        color="bg-emerald-600"
      />

      <Card
        title="⚠️ Outstanding"
        value={`₹${dashboard.outstandingBalance.toLocaleString()}`}
        color="bg-yellow-500"
      />

      <Card
        title="📅 Overdue"
        value={dashboard.overduePayments}
        color="bg-rose-600"
      />
    </div>
  );
};

export default CommercialDashboardCards;

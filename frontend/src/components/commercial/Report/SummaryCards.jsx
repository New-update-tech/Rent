const SummaryCards = ({ dashboard }) => {
  const cards = [
    {
      title: "Total Properties",
      value: dashboard.totalProperties,
      color: "bg-blue-500",
      icon: "🏢",
    },
    {
      title: "Occupied",
      value: dashboard.occupiedProperties,
      color: "bg-green-500",
      icon: "🏬",
    },
    {
      title: "Vacant",
      value: dashboard.vacantProperties,
      color: "bg-red-500",
      icon: "🏠",
    },
    {
      title: "Companies",
      value: dashboard.totalCompanies,
      color: "bg-purple-500",
      icon: "🏢",
    },
    {
      title: "Active Leases",
      value: dashboard.activeLeases,
      color: "bg-indigo-500",
      icon: "📄",
    },
    {
      title: "Verified KYC",
      value: dashboard.verifiedCompanies,
      color: "bg-emerald-500",
      icon: "✅",
    },
    {
      title: "Monthly Revenue",
      value: `₹${dashboard.monthlyRevenue}`,
      color: "bg-yellow-500",
      icon: "💰",
    },
    {
      title: "Pending Rent",
      value: `₹${dashboard.pendingRent}`,
      color: "bg-orange-500",
      icon: "⏳",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-white rounded-xl shadow hover:shadow-lg transition p-6"
        >
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">{card.title}</p>

              <h2 className="text-3xl font-bold mt-2">{card.value}</h2>
            </div>

            <div
              className={`${card.color} w-14 h-14 rounded-full flex items-center justify-center text-2xl text-white`}
            >
              {card.icon}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SummaryCards;

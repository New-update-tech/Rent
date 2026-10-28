const MaintenanceSummaryCards = ({ expenses = [] }) => {
  const totalExpenses = expenses.reduce(
    (sum, item) => sum + (item.amount || 0),
    0,
  );

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyExpenses = expenses
    .filter((item) => {
      const date = new Date(item.expenseDate);
      return (
        date.getMonth() === currentMonth && date.getFullYear() === currentYear
      );
    })
    .reduce((sum, item) => sum + (item.amount || 0), 0);

  const totalRecords = expenses.length;

  const categoryCount = {};

  expenses.forEach((item) => {
    const category = item.category || "Others";
    categoryCount[category] = (categoryCount[category] || 0) + item.amount;
  });

  const highestCategory =
    Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";

  const cards = [
    {
      title: "Total Expenses",
      value: `₹${totalExpenses.toLocaleString()}`,
      color: "bg-red-500",
    },
    {
      title: "This Month",
      value: `₹${monthlyExpenses.toLocaleString()}`,
      color: "bg-blue-500",
    },
    {
      title: "Total Records",
      value: totalRecords,
      color: "bg-green-500",
    },
    {
      title: "Highest Category",
      value: highestCategory,
      color: "bg-purple-500",
    },
  ];

  return (
    <div className="grid md:grid-cols-4 gap-6 mb-6">
      {cards.map((card) => (
        <div
          key={card.title}
          className={`${card.color} text-white rounded-xl p-6 shadow`}
        >
          <p className="text-sm opacity-80">{card.title}</p>

          <h2 className="text-3xl font-bold mt-2">{card.value}</h2>
        </div>
      ))}
    </div>
  );
};

export default MaintenanceSummaryCards;

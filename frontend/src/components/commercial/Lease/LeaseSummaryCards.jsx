import { FileText, CheckCircle, Clock, AlertTriangle } from "lucide-react";

const LeaseSummaryCards = ({ leases }) => {
  const total = leases.length;

  const active = leases.filter((l) => l.status === "Active").length;

  const expired = leases.filter((l) => l.status === "Expired").length;

  const expiring = leases.filter((lease) => {
    const end = new Date(lease.leaseEndDate);

    const today = new Date();

    const diff = (end - today) / (1000 * 60 * 60 * 24);

    return diff >= 0 && diff <= 30;
  }).length;

  const cards = [
    {
      title: "Total Leases",
      value: total,
      icon: FileText,
      color: "bg-blue-500",
    },
    {
      title: "Active",
      value: active,
      icon: CheckCircle,
      color: "bg-green-500",
    },
    {
      title: "Expiring Soon",
      value: expiring,
      icon: Clock,
      color: "bg-yellow-500",
    },
    {
      title: "Expired",
      value: expired,
      icon: AlertTriangle,
      color: "bg-red-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="bg-white rounded-xl shadow p-6 flex justify-between items-center"
          >
            <div>
              <p className="text-gray-500 text-sm">{card.title}</p>

              <h2 className="text-3xl font-bold mt-2">{card.value}</h2>
            </div>

            <div className={`${card.color} p-4 rounded-full text-white`}>
              <Icon size={28} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default LeaseSummaryCards;

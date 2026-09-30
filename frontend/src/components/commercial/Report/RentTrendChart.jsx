import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
);

const RentTrendChart = ({ trend = [] }) => {
  const data = {
    labels: trend.map((t) => t.month),

    datasets: [
      {
        label: "Expected Rent",
        data: trend.map((t) => t.expected),
        borderColor: "#2563eb",
      },
      {
        label: "Collected Rent",
        data: trend.map((t) => t.collected),
        borderColor: "#16a34a",
      },
      {
        label: "Pending Rent",
        data: trend.map((t) => t.pending),
        borderColor: "#dc2626",
      },
    ],
  };

  return (
    <div className="bg-white rounded-xl shadow p-6 mt-8">
      <h2 className="text-xl font-semibold mb-5">Rent Collection Trend</h2>

      <Line data={data} />
    </div>
  );
};

export default RentTrendChart;

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

const RevenueChart = ({ revenue = [] }) => {
  const data = {
    labels: revenue.map((item) => item.month),

    datasets: [
      {
        label: "Monthly Revenue",

        data: revenue.map((item) => item.amount),
      },
    ],
  };

  const options = {
    responsive: true,

    plugins: {
      legend: {
        position: "top",
      },
    },
  };

  return (
    <div className="bg-white rounded-xl shadow p-6 mt-8">
      <h2 className="text-xl font-semibold mb-5">Monthly Revenue</h2>

      <Bar data={data} options={options} />
    </div>
  );
};

export default RevenueChart;

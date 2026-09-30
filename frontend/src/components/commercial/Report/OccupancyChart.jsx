import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

const OccupancyChart = ({ occupied = 0, vacant = 0 }) => {
  const data = {
    labels: ["Occupied", "Vacant"],

    datasets: [
      {
        data: [occupied, vacant],

        backgroundColor: ["#22c55e", "#ef4444"],
      },
    ],
  };

  return (
    <div className="bg-white rounded-xl shadow p-6 mt-8">
      <h2 className="text-xl font-semibold mb-5">Property Occupancy</h2>

      <div className="w-72 mx-auto">
        <Pie data={data} />
      </div>
    </div>
  );
};

export default OccupancyChart;

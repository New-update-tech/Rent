import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import PageHeader from "../../../components/common/PageHeader";
import MaintenanceTable from "../../../components/commercial/Maintenance/MaintenanceTable";
import MaintenanceSummaryCards from "../../../components/commercial/Maintenance/MaintenanceSummaryCards";
import MonthlyExpenseChart from "../../../components/commercial/Maintenance/MonthlyExpenseChart";
import CategoryPieChart from "./CategoryPieChart";

import {
  getAllMaintenance,
  deleteMaintenance,
} from "../../../services/commercialMaintenanceService";

const MaintenanceList = () => {
  const navigate = useNavigate();

  const [maintenance, setMaintenance] = useState([]);

  const fetchMaintenance = async () => {
    try {
      const { data } = await getAllMaintenance();

      if (data.success) {
        setMaintenance(data.maintenance);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchMaintenance();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this expense?")) return;

    try {
      const { data } = await deleteMaintenance(id);

      toast.success(data.message);

      fetchMaintenance();
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };

  const totalExpense = maintenance.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="p-6">
      <Header title="Sendoff key handover" showBack={true} />
      <PageHeader
        title="Maintenance Management"
        subtitle="Track all commercial maintenance expenses"
        breadcrumbItems={[
          {
            label: "Commercial",
            path: "/commercial/dashboard",
          },
          {
            label: "Maintenance",
          },
        ]}
      />

      {/* Summary Card */}
      <div className="bg-white rounded-xl shadow p-6 mt-6 flex justify-between items-center">
        <div>
          <p className="text-gray-500">Total Expenses</p>

          <h2 className="text-3xl font-bold">₹ {totalExpense}</h2>
        </div>

        <button
          onClick={() => navigate("/commercial/maintenance/add")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg"
        >
          + Add Expense
        </button>
      </div>

      <div className="mt-6">
        <MaintenanceSummaryCards expenses={maintenance} />

        {/* Maintenance Table */}
        <div className="w-full">
          <MaintenanceTable maintenance={maintenance} onDelete={handleDelete} />
        </div>

        {/* Bottom Add Maintenance Button */}
        <div className="flex justify-center w-full mt-8 mb-8">
          <button
            type="button"
            onClick={() => navigate("/commercial/maintenance/add")}
            className="inline-flex items-center justify-center gap-2
        bg-blue-600 hover:bg-blue-700
        text-white font-semibold
        px-6 py-3 rounded-lg shadow-md
        transition-colors duration-200"
          >
            <span className="text-xl leading-none">+</span>
            Add Maintenance
          </button>
        </div>

        {/* Expense Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <MonthlyExpenseChart maintenance={maintenance} />
          <CategoryPieChart maintenance={maintenance} />
        </div>
      </div>
    </div>
  );
};

export default MaintenanceList;

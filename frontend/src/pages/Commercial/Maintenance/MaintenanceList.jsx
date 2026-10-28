import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Header from "../../../components/dashboard/Header";
import PageHeader from "../../../components/common/PageHeader";
import MaintenanceTable from "../../../components/commercial/Maintenance/MaintenanceTable";
import MaintenanceSummaryCards from "../../../components/commercial/Maintenance/MaintenanceSummaryCards";
import MonthlyExpenseChart from "../../../components/commercial/Maintenance/MonthlyExpenseChart";
import CategoryPieChart from "./CategoryPieChart";

import {
  getAllMaintenance,
  deleteMaintenance,
} from "../../../services/commercialMaintenanceService";
import useApi from "../../../hook/useApi.js";

const MaintenanceList = () => {
  const navigate = useNavigate();
  const api = useApi();

  const [maintenance, setMaintenance] = useState([]);

  useEffect(() => {
    let cancelled = false;

    getAllMaintenance(api)
      .then(({ data }) => {
        if (!data.success) {
          throw new Error(data.message || "Failed to load maintenance expenses");
        }

        if (!cancelled) {
          setMaintenance(Array.isArray(data.maintenance) ? data.maintenance : []);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          toast.error(
            error.response?.data?.message ||
              error.message ||
              "Failed to load maintenance expenses",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [api]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this expense?")) return;

    try {
      const { data } = await deleteMaintenance(id);

      toast.success(data.message);

      const { data: maintenanceData } = await getAllMaintenance(api);
      if (maintenanceData.success) {
        setMaintenance(
          Array.isArray(maintenanceData.maintenance)
            ? maintenanceData.maintenance
            : [],
        );
      }
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };

  const totalExpense = maintenance.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="p-6">
      <Header
        title="Maintenance"
        showBack={true}
        backTo="/commercial/dashboard"
      />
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
        actionButton={
          <button
            type="button"
            onClick={() => navigate("/commercial/maintenance/add")}
            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            + Add Maintenance
          </button>
        }
      />

      {/* Summary Card */}
      <div className="bg-white rounded-xl shadow p-6 mt-6 flex justify-between items-center">
        <div>
          <p className="text-gray-500">Total Expenses</p>

          <h2 className="text-3xl font-bold">₹ {totalExpense}</h2>
        </div>
      </div>

      <div className="mt-6">
        <MaintenanceSummaryCards expenses={maintenance} />

        {/* Expense Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <MonthlyExpenseChart maintenance={maintenance} />
          <CategoryPieChart maintenance={maintenance} />
        </div>

        {/* Maintenance Table */}
        <div className="mt-6 w-full">
          <MaintenanceTable maintenance={maintenance} onDelete={handleDelete} />
        </div>
      </div>
    </div>
  );
};

export default MaintenanceList;

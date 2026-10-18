import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import PageHeader from "../../../components/common/PageHeader";
import MaintenanceForm from "../../../components/commercial/Maintenance/MaintenanceForm";

import { addMaintenance } from "../../../services/commercialMaintenanceService";
import useApi from "../../../hook/useApi.js";

const AddMaintenance = () => {
  const navigate = useNavigate();
  const api = useApi();

  const handleSubmit = async (formData) => {
    try {
      const { data } = await addMaintenance(api, formData);

      if (data.success) {
        toast.success(data.message);

        navigate("/commercial/maintenance");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save expense");
    }
  };

  return (
    <div className="p-6">
      <PageHeader
        title="Add Maintenance Expense"
        subtitle="Record a new maintenance expense"
        breadcrumbItems={[
          { label: "Maintenance", path: "/commercial/maintenance" },
          { label: "Add Expense" },
        ]}
      />

      <div className="bg-white rounded-xl shadow p-6 mt-6">
        <MaintenanceForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
};

export default AddMaintenance;

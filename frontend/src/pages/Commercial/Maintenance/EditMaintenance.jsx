import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import PageHeader from "../../../components/common/PageHeader";
import MaintenanceForm from "../../../components/commercial/Maintenance/MaintenanceForm";

import {
  getMaintenanceById,
  updateMaintenance,
} from "../../../services/commercialMaintenanceService";

const EditMaintenance = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [maintenance, setMaintenance] = useState(null);

  useEffect(() => {
    fetchMaintenance();
  }, [id]);

  const fetchMaintenance = async () => {
    try {
      const { data } = await getMaintenanceById(id);

      if (data.success) {
        setMaintenance(data.maintenance);
      }
    } catch (error) {
      console.log(error);
      toast.error("Unable to load maintenance record");
    }
  };

  const handleUpdate = async (formData) => {
    try {
      const { data } = await updateMaintenance(id, formData);

      if (data.success) {
        toast.success(data.message);
        navigate("/commercial/maintenance");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Update failed");
    }
  };

  if (!maintenance) {
    return <div className="p-10 text-center text-gray-500">Loading...</div>;
  }

  return (
    <div className="p-6">
      <PageHeader
        title="Edit Maintenance"
        subtitle="Update maintenance expense"
        breadcrumbItems={[
          {
            label: "Commercial",
            path: "/commercial/dashboard",
          },
          {
            label: "Maintenance",
            path: "/commercial/maintenance",
          },
          {
            label: "Edit",
          },
        ]}
      />

      <div className="bg-white rounded-xl shadow mt-6 p-6">
        <MaintenanceForm
          initialData={maintenance}
          onSubmit={handleUpdate}
          buttonText="Update Expense"
        />
      </div>
    </div>
  );
};

export default EditMaintenance;

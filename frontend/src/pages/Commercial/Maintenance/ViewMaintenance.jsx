import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";

import PageHeader from "../../../components/common/PageHeader";
import { getMaintenanceById } from "../../../services/commercialMaintenanceService";

const ViewMaintenance = () => {
  const { id } = useParams();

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
      toast.error("Unable to load maintenance");
    }
  };

  if (!maintenance) {
    return <div className="p-10 text-center">Loading...</div>;
  }

  return (
    <div className="p-6">
      <PageHeader
        title="Maintenance Details"
        subtitle="View maintenance expense information"
        breadcrumbItems={[
          { label: "Commercial", path: "/commercial/dashboard" },
          { label: "Maintenance", path: "/commercial/maintenance" },
          { label: "View" },
        ]}
      />

      <div className="bg-white rounded-xl shadow mt-6 p-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <p className="text-gray-500">Property</p>
            <p className="font-semibold">
              {maintenance.propertyId?.propertyName}
            </p>
          </div>

          <div>
            <p className="text-gray-500">Expense</p>
            <p>{maintenance.expenseTitle}</p>
          </div>

          <div>
            <p className="text-gray-500">Category</p>
            <p>{maintenance.category}</p>
          </div>

          <div>
            <p className="text-gray-500">Amount</p>
            <p>₹ {maintenance.amount}</p>
          </div>

          <div>
            <p className="text-gray-500">Expense Date</p>
            <p>{new Date(maintenance.expenseDate).toLocaleDateString()}</p>
          </div>

          <div>
            <p className="text-gray-500">Remarks</p>
            <p>{maintenance.remarks || "-"}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewMaintenance;

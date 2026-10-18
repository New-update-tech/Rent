import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import PageHeader from "../../../components/common/PageHeader";

import LeaseTable from "../../../components/commercial/Lease/LeaseTable";

import { getLeases } from "../../../services/commercialLeaseService";

import LeaseSummaryCards from "../../../components/commercial/Lease/LeaseSummaryCards";
import usApi from "../../../hook/useApi.js";

const LeaseList = () => {
  const api = useApi();
  const navigate = useNavigate();

  const [leases, setLeases] = useState([]);

  useEffect(() => {
    fetchLeases();
  }, []);

  const fetchLeases = async () => {
    try {
      const { data } = await getLeases(api);

      if (data.success) {
        setLeases(data.leases);
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to load leases");
    }
  };

  return (
    <div className="p-6">
      <PageHeader
        title="Commercial Lease Agreements"
        subtitle="Manage commercial lease agreements"
        buttonText="+ Create Lease"
        onButtonClick={() => navigate("/commercial/lease/add")}
      />
      <LeaseSummaryCards leases={leases} />

      <LeaseTable leases={leases} refresh={fetchLeases} />
    </div>
  );
};

export default LeaseList;

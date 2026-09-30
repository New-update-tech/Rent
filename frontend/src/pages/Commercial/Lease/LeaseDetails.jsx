import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import { getLeaseById } from "../../../services/commercialLeaseService";

const LeaseDetails = () => {
  const { id } = useParams();

  const [lease, setLease] = useState(null);

  useEffect(() => {
    fetchLease();
  }, []);

  const fetchLease = async () => {
    const { data } = await getLeaseById(id);

    setLease(data.lease);
  };

  if (!lease) return <div>Loading...</div>;

  return <div>Lease Details Page</div>;
};

export default LeaseDetails;

import { useEffect, useState } from "react";
import PageHeader from "../../../components/common/PageHeader";
import KYCTable from "./KYCTable";
import { getAllKYC } from "../../../services/commercialKYCService";

const CommercialKYCList = () => {
  const [tenants, setTenants] = useState([]);

  const fetchKYC = async () => {
    try {
      const { data } = await getAllKYC();

      if (data.success) {
        setTenants(data.tenants);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchKYC();
  }, []);

  return (
    <div className="p-6">
      <PageHeader
        title="Commercial KYC Verification"
        subtitle="Verify business tenant documents"
        breadcrumbItems={[
          { label: "Commercial", path: "/commercial/dashboard" },
          { label: "KYC Verification" },
        ]}
      />

      <KYCTable tenants={tenants} refresh={fetchKYC} />
    </div>
  );
};

export default CommercialKYCList;

import React from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../../components/common/PageHeader";
import { useEffect, useState } from "react";
import { getBusinessTenants } from "../../../services/businessTenantService";
import BusinessTenantCard from "../../../components/commercial/BusinessTenant/BusinessTenantCard";
import BusinessTenantStats from "../../../components/commercial/BusinessTenant/BusinessTenantStats";
import BusinessTenantFilter from "../../../components/commercial/BusinessTenant/BusinessTenantFilter";
import useApi from "../../../hook/useApi.js";

const BusinessTenantList = () => {
  const api = useApi();
  const navigate = useNavigate();
  const [tenants, setTenants] = useState([]);

  const [search, setSearch] = useState("");

  const [businessType, setBusinessType] = useState("");

  const [industry, setIndustry] = useState("");

  const total = tenants.length;

  const active = tenants.filter((t) => t.leaseStatus === "Active").length;

  const expired = tenants.filter((t) => t.leaseStatus === "Expired").length;

  const totalIndustries = new Set(tenants.map((t) => t.industry)).size;

  const fetchTenants = async () => {
    try {
      const { data } = await getBusinessTenants({
        search,
        businessType,
        industry,
      });

      setTenants(data.tenants);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, [search, businessType, industry]);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <PageHeader
          title="Business Tenants"
          subtitle="Manage all business tenants"
          breadcrumbItems={[
            { label: "Commercial", path: "/dashboard" },
            { label: "Business Tenants" },
          ]}
        />

        <button
          onClick={() => navigate("/commercial/business-tenant/add")}
          className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg"
        >
          + Add Business Tenant
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
        <BusinessTenantStats
          title="Companies"
          value={total}
          color="bg-blue-600"
        />

        <BusinessTenantStats
          title="Active"
          value={active}
          color="bg-green-600"
        />

        <BusinessTenantStats
          title="Expired"
          value={expired}
          color="bg-red-600"
        />

        <BusinessTenantStats
          title="Industries"
          value={totalIndustries}
          color="bg-purple-600"
        />
      </div>

      <BusinessTenantFilter
        search={search}
        setSearch={setSearch}
        businessType={businessType}
        setBusinessType={setBusinessType}
        industry={industry}
        setIndustry={setIndustry}
        onReset={() => {
          setSearch("");
          setBusinessType("");
          setIndustry("");
        }}
      />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tenants.map((tenant) => (
          <BusinessTenantCard key={tenant._id} tenant={tenant} />
        ))}
      </div>
    </div>
  );
};

export default BusinessTenantList;

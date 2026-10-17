import React, { useEffect, useState } from "react";
import axios from "axios";
import PageHeader from "../../../components/common/PageHeader";
import CommercialDashboardCards from "../../../components/commercial/dashboard/CommercialDashboardCards";
import RecentCommercialPayments from "../../../components/commercial/dashboard/RecentCommercialPayments";
import OverdueCompanies from "../../../components/commercial/dashboard/OverdueCompanies";
import MonthlyCollectionChart from "../../../components/commercial/dashboard/MonthlyCollectionChart";
import useApi from "../../hook/useApi";

const CommercialDashboard = () => {
  const api = useApi();
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const { data } = await api.get("/api/commercial-dashboard");

      setDashboard(data.dashboard);
    } catch (error) {
      console.log(error);
    }
  };

  if (!dashboard) {
    return (
      <div className="p-10 text-center text-gray-500">Loading Dashboard...</div>
    );
  }

  return (
    <div className="p-6">
      <PageHeader
        title="Commercial Dashboard"
        subtitle="Overview of commercial properties and rent collection"
      />

      <CommercialDashboardCards dashboard={dashboard} />
      <RecentCommercialPayments payments={dashboard.recentPayments} />
      <OverdueCompanies companies={dashboard.overdueCompanies} />
      <MonthlyCollectionChart data={dashboard.monthlyCollection} />
    </div>
  );
};

export default CommercialDashboard;

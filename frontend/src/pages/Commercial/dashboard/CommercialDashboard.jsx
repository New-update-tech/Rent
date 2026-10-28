import React, { useEffect, useState } from "react";
import PageHeader from "../../../components/common/PageHeader";
import CommercialDashboardCards from "./CommercialDashboardCards";
import RecentCommercialPayments from "./RecentCommercialPayments";
import OverdueCompanies from "../../../components/commercial/dashboard/OverdueCompanies";
import MonthlyCollectionChart from "../../../components/commercial/dashboard/MonthlyCollectionChart";
import useApi from "../../../hook/useApi.js";

const CommercialDashboard = () => {
  const api = useApi();
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    let cancelled = false;

    api
      .get("/api/commercial-dashboard")
      .then(({ data }) => {
        if (!cancelled) {
          setDashboard(data.dashboard);
        }
      })
      .catch((error) => {
        console.error("Failed to load commercial dashboard:", error);
      });

    return () => {
      cancelled = true;
    };
  }, [api]);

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

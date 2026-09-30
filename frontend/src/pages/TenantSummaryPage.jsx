import React from "react";
import Header from "../components/dashboard/Header";
import Sidebar from "../components/dashboard/Sidebar";
import TenantSummaryTable from "../components/tenant-summary/TenantSummaryTable";

const TenantSummaryPage = () => {
  return (
    <div className="flex h-screen bg-[#F3F2F9]">
      <Sidebar />

      <div className="flex-1 ml-64">
        <Header title="Tenant Summary" showBack={true} />

        <div className="p-5">
          <TenantSummaryTable />
        </div>
      </div>
    </div>
  );
};

export default TenantSummaryPage;

import React from "react";
import Header from "../components/dashboard/Header";
import Sidebar from "../components/dashboard/Sidebar";
import TenantProfile from "../components/tenant-summary/TenantProfile";

const TenantProfilePage = () => {
  return (
    <div className="flex min-h-screen bg-[#F3F2F9]">
      <Sidebar />

      <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col ml-0 md:ml-64">
        <Header title="Tenant Summary" showBack={true} />

        <div className="p-3 sm:p-6">
          <TenantProfile />
        </div>
      </div>
    </div>
  );
};

export default TenantProfilePage;

import React from "react";
import Header from "../components/dashboard/Header";
import Sidebar from "../components/dashboard/Sidebar";
import TopBar from "../components/dashboard/TopBar";
import ImageCarousel from "../components/dashboard/ImageCarousel";
import StatsCards from "../components/dashboard/StatsCards";
import FeatureGrid from "../components/dashboard/FeatureGrid";
import TenantCard from "../components/tenant-details/TenantCard";
import Button from "../components/common/Button";
import AddTenant from "../components/tenant-details/AddTenant";
import { useState } from "react";

const TenantDetailsPage = ({ title }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex h-screen bg-[#F3F2F9]">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Header title="Tenant Details" showBack={true} />
        <TopBar />
        <div className="space-y-6">
          <ImageCarousel />
          <StatsCards />
          <TenantCard />
          <Button onClick={() => setOpen(true)} />
          {/* Show Add Tenant Component */}
          {open && <AddTenant onClose={() => setOpen(false)} />}
          {/* <FeatureGrid /> */}
        </div>
      </div>
    </div>
  );
};

export default TenantDetailsPage;

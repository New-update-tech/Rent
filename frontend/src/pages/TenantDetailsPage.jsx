import React from "react";
import Header from "../components/dashboard/Header";
import Sidebar from "../components/dashboard/Sidebar";
import TopBar from "../components/dashboard/TopBar";
import ImageCarousel from "../components/dashboard/ImageCarousel";
import StatsCards from "../components/dashboard/StatsCards";
import FeatureGrid from "../components/dashboard/FeatureGrid";
import TenantCard from "../components/tenant-details/TenantCard";
import TenantList from "../components/tenant-details/TenantList";
import Button from "../components/common/Button";
import AddTenant from "../components/tenant-details/AddTenant";
import { useState } from "react";
import { useRef } from "react";

const TenantDetailsPage = ({ title }) => {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const tenantRefreshRef = useRef(null);
  return (
    <div className="flex h-full bg-[#F3F2F9]">
      <Sidebar />
      <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col ml-0 md:ml-64">
        <Header title="Tenant Details" showBack={true} />
        <TopBar
          showBusinessSelector={false}
          selectedDistrict={selectedDistrict}
          setSelectedDistrict={setSelectedDistrict}
        />
        <div className="flex justify-center gap-12 px-6 py-2 border-gray-200 rounded-md mx-4 bg-white">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`px-6 py-1 text-sm font-medium ${
              activeTab === "overview"
                ? "bg-white border-b-2 border-blue-500 text-blue-600"
                : "text-gray-500"
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("tenantList")}
            className={`px-6 py-1 text-sm font-medium ${
              activeTab === "tenantList"
                ? "bg-white border-b-2 border-blue-500 text-blue-600"
                : "text-gray-500"
            }`}
          >
            Tenant List
          </button>
        </div>
        <div className="space-y-6">
          <ImageCarousel />
          <StatsCards />
          {activeTab === "overview" ? (
            <TenantCard refreshRef={tenantRefreshRef} />
          ) : (
            <div className="px-4">
              <TenantList refreshRef={tenantRefreshRef} />
            </div>
          )}
          <Button onClick={() => setOpen(true)} />
          {/* Show Add Tenant Component */}
          {open && (
            <AddTenant
              onClose={() => setOpen(false)}
              onTenantAdded={() => tenantRefreshRef.current?.()}
            />
          )}
          {/* <FeatureGrid /> */}
        </div>
      </div>
    </div>
  );
};

export default TenantDetailsPage;

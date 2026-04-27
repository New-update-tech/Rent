import React from "react";
import Header from "../components/dashboard/Header";
import Sidebar from "../components/dashboard/Sidebar";
import TopBar from "../components/dashboard/TopBar";
import ImageCarousel from "../components/dashboard/ImageCarousel";
import StatsCards from "../components/dashboard/StatsCards";
import FeatureGrid from "../components/dashboard/FeatureGrid";

const Dashboard = () => {
  return (
    <div className="flex h-screen bg-[#F3F2F9]">
      {/* sidebar */}
      <Sidebar />

      {/* maincontent */}
      <div className="flex-1 flex flex-col ml-64">
        <Header title="Dashboard" />
        <TopBar />
        <div className="space-y-3">
          <ImageCarousel />
          <StatsCards />
          <FeatureGrid />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

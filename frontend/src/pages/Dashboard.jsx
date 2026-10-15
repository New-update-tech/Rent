import React from "react";
import Header from "../components/dashboard/Header";
import Sidebar from "../components/dashboard/Sidebar";
import TopBar from "../components/dashboard/TopBar";
import ImageCarousel from "../components/dashboard/ImageCarousel";
import StatsCards from "../components/dashboard/StatsCards";
import FeatureGrid from "../components/dashboard/FeatureGrid";
import { useState, useEffect } from "react";
import Overview from "../components/house360/Overview";
import axios from "axios";
import BusinessTypeModal from "../components/Business/BusinessTypeModal";
import { useBusiness } from "../context/BusinessContext";
import { useAuth } from "@clerk/clerk-react";

const Dashboard = () => {
  const [houses, setHouses] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const { businessType, changeBusiness } = useBusiness();
  const { isLoaded, isSignedIn, getToken } = useAuth();

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    const fetchHouses = async () => {
      try {
        const token = await getToken();

        if (!token) {
          console.error("Clerk session token is missing.");
          return;
        }

        const response = await axios.get(
          "https://rentapp-api-vxdq.onrender.com/api/allocation/houses-status",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setHouses(response.data.data ?? []);
      } catch (error) {
        console.error(
          "Failed to fetch houses:",
          error.response?.status,
          error.response?.data ?? error.message,
        );
      }
    };

    fetchHouses();
  }, [isLoaded, isSignedIn, getToken]);

  const filteredHouses = houses.filter((house) => {
    return selectedDistrict === "" || house.district === selectedDistrict;
  });

  const handleBusinessSelect = (type) => {
    changeBusiness(type);
  };

  return (
    <>
      {/* Dashboard */}
      <div
        className={`flex h-screen bg-[#F3F2F9] transition-all duration-300 ${
          !businessType ? "blur-sm pointer-events-none select-none" : ""
        }`}
      >
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <div className="flex-1 flex flex-col ml-64">
          <Header title="Dashboard" />

          <TopBar
            selectedDistrict={selectedDistrict}
            setSelectedDistrict={setSelectedDistrict}
            businessType={businessType}
            setBusinessType={changeBusiness}
          />

          <div className="space-y-3">
            <ImageCarousel />
            <StatsCards filteredHouses={filteredHouses} />
            <FeatureGrid />
          </div>
        </div>
      </div>

      {/* Popup (Outside Blur Container) */}
      {!businessType && <BusinessTypeModal onSelect={handleBusinessSelect} />}
    </>
  );
};

export default Dashboard;

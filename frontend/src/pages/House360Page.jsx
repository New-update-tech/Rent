import React from "react";
import { useState } from "react";
import Sidebar from "../components/dashboard/Sidebar";
import Overview from "../components/house360/Overview";
import Header from "../components/dashboard/Header";

const KeyHandoverPage = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedHouse, setSelectedHouse] = useState(null);

  return (
    <div className="flex h-full bg-[#F3F2F9]">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Header title="House360 view " showBack={true} />
        <div className="flex justify-between px-45 py-2 border-gray-200 rounded-md mt-2 overflow-visible w-full max-w-310  bg-white mx-auto">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-6 py-0.5 text-sm font-medium ${
              activeTab === "overview"
                ? "bg-white border-b-2 border-blue-500"
                : "text-gray-500"
            }`}
          >
            Overview
          </button>

          <button
            onClick={() => setActiveTab("houseList")}
            className={`px-6 py-0.5 text-sm font-medium ${
              activeTab === "houseList"
                ? "bg-white border-b-2 border-blue-500"
                : "text-gray-500"
            }`}
          >
            House360 List
          </button>
        </div>

        {/* content */}
        <div>
          {activeTab === "overview" && (
            <Overview selectedHouse={selectedHouse} />
          )}

          {activeTab === "houseList" && (
            <HouseList setSelectedHouse={setSelectedHouse} />
          )}
        </div>
      </div>
    </div>
  );
};

export default KeyHandoverPage;

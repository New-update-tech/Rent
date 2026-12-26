import React from "react";
import { useState } from "react";
import Sidebar from "../components/dashboard/Sidebar";
import NewAllocation from "../components/keyhandover/NewAllocation";
import Header from "../components/dashboard/Header";
import HouseList from "../components/keyhandover/HouseList";

const KeyHandoverPage = () => {
  const [activeTab, setActiveTab] = useState("newAllocation");
  const [selectedHouse, setSelectedHouse] = useState(null);

  return (
    <div className="flex h-full bg-[#F3F2F9]">
      <Sidebar />
      <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col ml-0 md:ml-64">
        <Header title="Welcome Key Handover" showBack={true} />
        <div className="flex justify-center gap-6 sm:gap-16 px-4 py-2 border-gray-200 rounded-md mt-2 overflow-visible w-full max-w-310 bg-white mx-auto">
          <button
            onClick={() => setActiveTab("newAllocation")}
            className={`px-6 py-0.5 text-sm font-medium ${
              activeTab === "newAllocation"
                ? "bg-white border-b-2 border-blue-500"
                : "text-gray-500"
            }`}
          >
            New allocation
          </button>

          <button
            onClick={() => setActiveTab("houseList")}
            className={`px-6 py-0.5 text-sm font-medium ${
              activeTab === "houseList"
                ? "bg-white border-b-2 border-blue-500"
                : "text-gray-500"
            }`}
          >
            Property List
          </button>
        </div>

        {/* content */}
        <div>
          {activeTab === "newAllocation" && (
            <NewAllocation selectedHouse={selectedHouse} />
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

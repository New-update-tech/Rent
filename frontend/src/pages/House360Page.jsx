import React, { useRef, useState } from "react";
import Sidebar from "../components/dashboard/Sidebar";
import Overview from "../components/house360/Overview";
import HouseList from "../components/keyhandover/HouseList";
import HouseListTable from "../components/house-details/HouseListTable";
import AddHouseDetails from "../components/house-details/AddHouseDetails";
import Header from "../components/dashboard/Header";

const KeyHandoverPage = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedHouse, setSelectedHouse] = useState(null);
  const [showAddHouse, setShowAddHouse] = useState(false);
  const houseTableRefreshRef = useRef(null);

  return (
    <div className="flex h-full bg-[#F3F2F9]">
      <Sidebar />
      <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col ml-0 md:ml-64">
        <Header title="Property View" showBack={true} />
        <div className="flex flex-wrap justify-center gap-4 sm:gap-12 px-4 py-2 border-gray-200 rounded-md mt-2 overflow-visible w-full max-w-310 bg-white mx-auto">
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
            Property 360 List
          </button>

          <button
            onClick={() => setActiveTab("houseDetails")}
            className={`px-6 py-0.5 text-sm font-medium ${
              activeTab === "houseDetails"
                ? "bg-white border-b-2 border-blue-500"
                : "text-gray-500"
            }`}
          >
            Property Details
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

          {activeTab === "houseDetails" && (
            <div className="mx-auto mt-4 w-full max-w-310 rounded-md bg-white shadow-sm">
              <div className="flex justify-end px-5 pt-5">
                <button
                  type="button"
                  onClick={() => setShowAddHouse(true)}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  + Add Property
                </button>
              </div>
              <HouseListTable refreshRef={houseTableRefreshRef} />
            </div>
          )}
        </div>
      </div>

      {showAddHouse && (
        <AddHouseDetails
          onClose={() => setShowAddHouse(false)}
          onSaved={() => houseTableRefreshRef.current?.()}
        />
      )}
    </div>
  );
};

export default KeyHandoverPage;

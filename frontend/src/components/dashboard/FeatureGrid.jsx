import React from "react";

import { useNavigate } from "react-router-dom";

import { useBusiness } from "../../context/BusinessContext";
import { dashboardFeatures } from "../../data/dashboardFeatures";

const FeatureGrid = () => {
  const navigate = useNavigate();
  const { businessType } = useBusiness();

  const features =
    dashboardFeatures[businessType] || dashboardFeatures.Residential;

  // const features = [
  //   { title: "Tenant Details", icon: "👤", path: "/tenant-details" },
  //   { title: "Home Details", icon: "🏡", path: "/home-details" },
  //   { title: "Agreement Details", icon: "📄", path: "/agreement-details" },
  //   { title: "Tenant Summary", icon: "📊", path: "/tenant-summary" },
  //   { title: "Key Handover", icon: "🔑", path: "/welcomekey-handover" },
  //   { title: "Sendoff Key", icon: "📦", path: "/sendoff-key" },
  //   { title: "Total Refund", icon: "💰", path: "/total-refund" },
  //   { title: "Maintenance Expense", icon: "⚙️", path: "/expense-list" },
  //   { title: "Tenant list", icon: "📋", path: "/tenant-list" },
  //   { title: "Allocation List", icon: "🏘️", path: "/allocations" },
  //   {
  //     title: "House360 view",
  //     icon: <FaLaptopHouse size={24} color="green" />,
  //     path: "/house360",
  //   },
  //   {
  //     title: "Rent Payment Status",
  //     icon: <FaHouseCircleCheck size={24} color="teal" />,
  //     path: "/rent-payment-status",
  //   },
  // ];
  return (
    <div className="bg-white p-4 rounded-xl shadow-md mx-2 ">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map((item, i) => (
          <div
            key={item.title}
            onClick={() => {
              if (item.path) {
                navigate(item.path);
              }
            }}
            // onClick={() => navigate(item.path)}
            className="flex items-center gap-4 bg-[#E5EDF3] p-4 rounded-xl hover:scale-105 transition cursor-pointer "
          >
            <div className="text-2xl">{item.icon}</div>
            <p className="font-medium">{item.title}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeatureGrid;

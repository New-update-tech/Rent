import React from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

const FeatureGrid = () => {
  const navigate = useNavigate();
  const features = [
    { title: "Tenant Details", icon: "🏠", path: "/tenant-details" },
    { title: "Home Details", icon: "🏡", path: "/home-details" },
    { title: "Agreement Details", icon: "📄", path: "/agreement-details" },
    { title: "Tenant Summary", icon: "📊", path: "/tenant-summary" },
    { title: "Key Handover", icon: "🔑", path: "/welcomekey-handover" },
    { title: "Sendoff Key", icon: "📦", path: "/sendoff-key" },
    { title: "Total Refund", icon: "💰" },
    { title: "Maintenance Expense", icon: "⚙️" },
    { title: "Tenant list", icon: "📋", path: "/tenant-list" },
  ];
  return (
    <div className="bg-white p-4 rounded-xl shadow-md mx-2 ">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map((item, i) => (
          <div
            key={i}
            onClick={() => navigate(item.path)}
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

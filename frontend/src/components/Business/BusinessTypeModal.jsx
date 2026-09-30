import React, { useState } from "react";
import { useUser } from "@clerk/clerk-react";

const businessTypes = [
  {
    id: "Residential",
    icon: "🏠",
    title: "Residential",
    desc: "Manage Houses & Tenants",
  },
  {
    id: "Commercial",
    icon: "🏢",
    title: "Commercial",
    desc: "Manage Shops & Offices",
  },
  {
    id: "Hotel",
    icon: "🏨",
    title: "Hotel",
    desc: "Manage Rooms & Guests",
  },
];

const BusinessTypeModal = ({ onSelect }) => {
  const [selected, setSelected] = useState("");
  const { user, isLoaded } = useUser();
  console.log(user?.firstName);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-md">
      <div className="bg-white rounded-3xl w-175 p-8 shadow-2xl">
        <h2 className="text-4xl font-bold text-gray-900">
          👋 Welcome back, {user?.firstName}!
        </h2>

        <p className="text-center text-gray-500 mt-2">
          Select your workspace to continue.
        </p>

        <div className="grid grid-cols-3 gap-5 mt-8">
          {businessTypes.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelected(item.id)}
              className={`cursor-pointer rounded-2xl border p-6 text-center transition-all

                ${
                  selected === item.id
                    ? "border-orange-500 bg-orange-50"
                    : "border-gray-200 hover:border-orange-300"
                }
              `}
            >
              <div className="text-5xl">{item.icon}</div>

              <h3 className="font-bold mt-3">{item.title}</h3>

              <p className="text-sm text-gray-500 mt-2">{item.desc}</p>
            </div>
          ))}
        </div>

        <button
          disabled={!selected}
          onClick={() => onSelect(selected)}
          className="w-full mt-8 bg-orange-500 text-white py-3 rounded-xl disabled:bg-gray-300"
        >
          {selected ? `Continue with ${selected}` : "Select a Workspace"}
        </button>
      </div>
    </div>
  );
};

export default BusinessTypeModal;

import React, { useState } from "react";
import { IoChevronDown } from "react-icons/io5";

const BusinessSelector = ({ businessType, setBusinessType }) => {
  const [open, setOpen] = useState(false);

  const businessTypes = [
    { id: "Residential", icon: "🏠" },
    { id: "Commercial", icon: "🏢" },
    { id: "Hotel", icon: "🏨" },
  ];

  return (
    <>
      <div
        onClick={() => setOpen(true)}
        className="bg-orange-500 text-white rounded-2xl px-4 py-3 flex items-center justify-between shadow-lg cursor-pointer hover:bg-orange-600 transition min-w-60"
      >
        <span className="font-semibold">
          {businessType === "Residential" && "🏠"}
          {businessType === "Commercial" && "🏢"}
          {businessType === "Hotel" && "🏨"} {businessType}
        </span>

        <IoChevronDown />
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-[400px] rounded-3xl p-6">
            <h2 className="text-2xl font-bold mb-5">Select Workspace</h2>

            <div className="space-y-3">
              {businessTypes.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setBusinessType(item.id);
                    localStorage.setItem("businessType", item.id);
                    setOpen(false);
                  }}
                  className={`p-4 rounded-xl cursor-pointer transition ${
                    businessType === item.id
                      ? "bg-orange-100 border border-orange-500"
                      : "hover:bg-gray-100"
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>

                  <span className="ml-3 font-semibold">{item.id}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BusinessSelector;

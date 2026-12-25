import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiHome, FiMenu, FiX } from "react-icons/fi";
import { TbHelpSquare } from "react-icons/tb";
import { IoSettingsOutline } from "react-icons/io5";
import { LuSquareArrowRight } from "react-icons/lu";
import { useUser, useClerk } from "@clerk/clerk-react";
import { useBusiness } from "../../context/BusinessContext";
import { dashboardFeatures } from "../../data/dashboardFeatures";

const Sidebar = () => {
  const { user } = useUser();
  const { openUserProfile } = useClerk();
  const navigate = useNavigate();
  const location = useLocation();
  const { businessType } = useBusiness();
  const [mobileOpen, setMobileOpen] = useState(false);

  const modules =
    dashboardFeatures[businessType] || dashboardFeatures.Residential;

  const isActive = (path) =>
    path === "/"
      ? location.pathname === "/" || location.pathname === "/dashboard-360"
      : location.pathname === path;

  const handleNavigate = (path) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Hamburger Toggle */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation menu"
        className="fixed top-4 left-3 z-40 rounded-lg bg-[#193948] p-2 text-white shadow md:hidden"
      >
        <FiMenu size={20} />
      </button>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <div
        className={`flex flex-col shadow w-64 bg-[#193948] text-white p-4 h-screen fixed top-0 left-0 z-50 transition-transform duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="mb-5 flex items-center justify-between px-2">
          <button
            type="button"
            onClick={() => handleNavigate("/")}
            className="text-left text-[22px] font-bold font-exo text-[#d9d9d9] hover:text-white transition"
          >
            RENT MANAGER
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1 text-[#d9d9d9] hover:bg-white/10 md:hidden"
          >
            <FiX size={20} />
          </button>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto space-y-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => handleNavigate("/")}
            className={`w-full flex gap-2 items-center px-2.5 py-2 rounded-lg text-left text-[13px] whitespace-nowrap transition ${
              isActive("/")
                ? "bg-white/15 text-white font-semibold"
                : "text-[#d9d9d9] hover:bg-white/10 hover:text-white"
            }`}
          >
            <FiHome size={16} className="shrink-0" />
            <span>Dashboard 360</span>
          </button>

          <div className="pt-3 pb-1 px-2.5 text-[11px] uppercase tracking-wider text-white/50">
            {businessType || "Residential"} Modules
          </div>

          {modules.map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => handleNavigate(item.path)}
              className={`w-full flex gap-2 items-center px-2.5 py-2 rounded-lg text-left text-[13px] whitespace-nowrap transition ${
                isActive(item.path)
                  ? "bg-white/15 text-white font-semibold"
                  : "text-[#d9d9d9] hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="text-[15px] shrink-0">{item.icon}</span>
              <span>{item.title}</span>
            </button>
          ))}
        </nav>

        <div className="pt-4 mt-2 border-t border-white/15 space-y-3">
          <div className="flex gap-2 items-center px-2">
            <TbHelpSquare />
            <p className="cursor-pointer text-[#d9d9d9] hover:text-gray-300 text-[14px]">
              Help & Support
            </p>
          </div>
          <div className="flex gap-2 items-center px-2">
            <IoSettingsOutline />
            <p className="cursor-pointer text-[#d9d9d9] hover:text-gray-300 text-[14px]">
              Settings
            </p>
          </div>
        </div>
        <div
          onClick={() => openUserProfile()}
          className="flex items-center justify-between border-t border-gray-300/40 -mx-4 px-4 pt-3 mt-3 cursor-pointer"
        >
          <div className="flex items-center min-w-0">
            <img
              src={user?.imageUrl || "/pro.png"}
              alt="Profile"
              className="w-9 h-9 rounded-full shrink-0"
            />
            <div className="flex flex-col pl-3 min-w-0">
              <div className="text-sm truncate">{user?.fullName || "User"}</div>
              <span className="text-xs text-[#acacb0] truncate">
                {user?.primaryEmailAddress?.emailAddress}
              </span>
            </div>
          </div>
          <LuSquareArrowRight className="shrink-0" />
        </div>
      </div>
    </>
  );
};

export default Sidebar;

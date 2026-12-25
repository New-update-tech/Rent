import React from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import NotificationBell from "../notifications/NotificationBell";

const Header = ({ title, showBack = false, backTo }) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (backTo) {
      navigate(backTo);
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/dashboard");
    }
  };

  return (
    <div className="bg-white backdrop-blur-xl border-b border-white/20 pl-14 pr-4 md:px-8 py-4 md:py-6 w-full flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-4">
        {showBack && (
          <button
            type="button"
            onClick={handleBack}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-[#193948] hover:bg-gray-100 transition"
          >
            <FaArrowLeftLong />
            <span>Back</span>
          </button>
        )}

        <h1 className="text-sm font-medium text-[#193948] flex items-center gap-2">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <NotificationBell />
        {/* Profile */}
      </div>
    </div>
  );
};

export default Header;

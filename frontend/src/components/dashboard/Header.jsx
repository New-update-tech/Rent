import React from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";

const Header = ({ title, showBack = false }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white backdrop-blur-xl border-b border-white/20 px-8 py-6 h-4 w-full flex items-center sticky top-0 z-10">
      {showBack && (
        <button
          onClick={() => navigate("/dashboard")} // 👈 go back
          className="p-2 rounded-lg hover:bg-gray-100 transition"
        >
          <FaArrowLeftLong />
        </button>
      )}

      <h1 className="text-sm font-medium text-[#193948] flex items-center gap-2">
        {title}
      </h1>
    </div>
  );
};

export default Header;

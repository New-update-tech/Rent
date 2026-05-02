import React from "react";
import { FiHome } from "react-icons/fi";
import { MdOutlineLocationOn } from "react-icons/md";
import { FiBell } from "react-icons/fi";
import { FaRegUser } from "react-icons/fa";
import { TbHelpSquare } from "react-icons/tb";
import { IoSettingsOutline } from "react-icons/io5";
import { LuSquareArrowRight } from "react-icons/lu";
import { useUser, useClerk } from "@clerk/clerk-react";

const Sidebar = () => {
  const { user } = useUser();

  const { openUserProfile } = useClerk();
  return (
    <div className=" flex-col shadow md:flex w-64 bg-[#193948] text-white p-5 h-screen fixed z-10 ">
      <h1 className="text-[22px] font-bold mb-10 font-exo text-[#d9d9d9]">
        RENT MANAGER
      </h1>

      <nav className="space-y-5 ">
        <div className="flex  gap-2 items-center">
          <div>
            <FiHome size={20} color="#d9d9d9" />
          </div>
          <p className="cursor-pointer text-[15px] text-[#d9d9d9] hover:text-gray-300">
            Home
          </p>
        </div>
        <div className="flex  gap-2 items-center">
          <div>
            <MdOutlineLocationOn size={22} color="#d9d9d9" />
          </div>
          <p className="cursor-pointer text-[15px] text-[#d9d9d9] hover:text-gray-300">
            Location
          </p>
        </div>
        <div className="flex  gap-2 items-center">
          <div>
            <FiBell size={20} color="#d9d9d9" />
          </div>
          <p className="cursor-pointer text-[15px] text-[#d9d9d9] hover:text-gray-300">
            Notification
          </p>
        </div>
        <div className="flex  gap-2 items-center">
          <div>
            <FaRegUser size={20} color="#d9d9d9" />
          </div>
          <p className="cursor-pointer text-[15px] text-[#d9d9d9] hover:text-gray-300">
            Profile
          </p>
        </div>
      </nav>

      <div className="mt-auto space-y-4 ">
        <div className="flex  gap-2 items-center">
          <TbHelpSquare />
          <p className="cursor-pointer text-[#d9d9d9] hover:text-gray-300 text-[15px]">
            Help & Support
          </p>
        </div>
        <div className="flex  gap-2 items-center ">
          <IoSettingsOutline />
          <p className="cursor-pointer text-[#d9d9d9] hover:text-gray-300 text-[15px]">
            Settings
          </p>
        </div>
      </div>
      <div
        onClick={() => openUserProfile()}
        className="flex items-center justify-between border-t border-gray-300 -mx-5 -pt-2 mt-2"
      >
        <div className="flex items-center">
          <img
            src={user?.imageUrl || "/pro.png"}
            alt="Profile"
            className="w-10 h-10 mt-4 rounded-full"
          />
          <div className="flex flex-col mt-3 pl-3">
            <div>{user?.fullName || "User"}</div>
            <span className="text-xs text-[#acacb0]">
              {user?.primaryEmailAddress?.emailAddress}
            </span>
          </div>
        </div>
        <LuSquareArrowRight className=" cursor-pointer" />
      </div>
    </div>
  );
};

export default Sidebar;

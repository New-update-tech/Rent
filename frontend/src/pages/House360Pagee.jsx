import React from "react";
import { useState } from "react";
import Sidebar from "../components/dashboard/Sidebar";
//import NewAllocation from "../components/keyhandover/NewAllocation";
import Header from "../components/dashboard/Header";
//import HouseList from "../components/keyhandover/HouseList";
import houseImg from "../assets/house.png";
import DropDown from "../components/common/DropDown";
import Button from "../components/common/Button";

const House360Page = () => {
  const [selected, setSelected] = useState(null);

  const [activeTab, setActiveTab] = useState("overView");

  const houses = [
    { id: 1, count: 5 },
    { id: 2, count: 4 },
    { id: 3, count: 2 },
    { id: 4, count: 5 },
    { id: 5, count: 5 },
    { id: 6, count: 5 },
    { id: 7, count: 3 },
    { id: 8, count: 1 },
    { id: 9, count: 7 },
    { id: 10, count: 2 },
    { id: 11, count: 2 },
    { id: 12, count: 1 },
  ];

  const stateOptions = [...new Set(houses.map((h) => h.state).filter(Boolean))];

  const districtOptions = [
    ...new Set(
      houses
        .filter((h) => !form.state || h.state === form.state)
        .map((h) => h.district)
        .filter(Boolean),
    ),
  ];

  const cityOptions = [
    ...new Set(
      houses
        .filter(
          (h) =>
            (!form.state || h.state === form.state) &&
            (!form.district || h.district === form.district),
        )
        .map((h) => h.city)
        .filter(Boolean),
    ),
  ];

  const floorOptions = [
    ...new Set(
      houses
        .filter(
          (h) =>
            (!form.state || h.state === form.state) &&
            (!form.district || h.district === form.district) &&
            (!form.city || h.city === form.city),
        )
        .map((h) => h.floor)
        .filter(Boolean),
    ),
  ];

  const [form, setForm] = useState({
    description: "",
    paidBy: "",
  });
  //filter cards
  const filteredHouses = houses.filter((house) => {
    return (
      (form.state === "" || house.state === form.state) &&
      (form.district === "" || house.district === form.district) &&
      (form.city === "" || house.city === form.city) &&
      (form.floor === "" || house.floor === form.floor)
    );
  });

  return (
    <>
      <div className="flex h-screen bg-[#F3F2F9]">
        <Sidebar />
        <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col ml-0 md:ml-64">
          <Header title="House 360 view" showBack={true} />
          <div className="flex justify-between px-45 py-2 border-gray-200 rounded-md mt-2 overflow-hidden w-full max-w-310  bg-white mx-auto">
            <button
              onClick={() => setActiveTab("overView")}
              className={`px-6 py-0.5 text-sm font-medium ${
                activeTab === "overView"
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
              House List
            </button>
          </div>

          {/* content */}
          <div>
            {activeTab === "newAllocation" && (
              <div className="  mx-auto p-6  w-full max-w-310 shadow-sm mt-4">
                <div className="flex flex-wrap gap-4 justify-center py-3.5">
                  <div className="bg-blue-800 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-700 cursor-pointer">
                    Coimbatore
                  </div>
                  <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
                    Salem
                  </div>
                  <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
                    Trichy
                  </div>
                  <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
                    Madurai
                  </div>
                  <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
                    4th floor
                  </div>
                  <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
                    5th floor
                  </div>
                  <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
                    6th floor
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 justify-center">
                  <div className="bg-blue-800 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-700 cursor-pointer">
                    Ground floor
                  </div>
                  <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
                    1st floor
                  </div>
                  <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
                    2nd floor
                  </div>
                  <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
                    3rd floor
                  </div>
                  <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
                    4th floor
                  </div>
                  <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
                    5th floor
                  </div>
                  <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
                    6th floor
                  </div>
                </div>
              </div>
            )}
            {activeTab === "houseList" && <HouseList />}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 my-4 mx-5">
            {/* left side */}
            <div className="bg-white p-4 rounded-lg ">
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 py-5">
                {filteredHouses.map((house) => (
                  <div
                    key={house.id}
                    onClick={() => setSelected(house._id)}
                    className={`relative cursor-pointer rounded-xl border p-3 flex flex-col items-center justify-center transition duration-300
                    ${
                      selected === house._id
                        ? "bg-[#068C78] border-[#068C78]"
                        : "bg-white border-gray-200 hover:border-blue-400 hover:shadow-md"
                    }
                  `}
                  >
                    {/* 🟢 🔴 Rent Flag */}
                    <div className="absolute top-1 left-1">
                      {house.rentStatus === "paid" ? (
                        <span className="text-green-500 text-lg">🟢</span>
                      ) : (
                        <span className="text-red-500 text-lg">🔴</span>
                      )}
                    </div>

                    {/* 👥 Total Members */}
                    <div className="absolute -top-2 -right-2 bg-white border border-gray-300 text-xs w-6 h-6 flex items-center justify-center rounded-full shadow">
                      {house.totalMembers || 0}
                    </div>

                    {/* 🏠 House Image */}
                    <img
                      src={houseImg}
                      alt="house"
                      className="w-16 h-16 object-contain"
                    />

                    {/* 🏠 House Number */}
                    <p
                      className={`mt-2 text-sm font-semibold ${
                        selected === house._id ? "text-white" : "text-gray-700"
                      }`}
                    >
                      {house.houseNumber}
                    </p>

                    {/* Occupied/Vacant */}
                    <span
                      className={`mt-1 text-xs px-2 py-1 rounded-full ${
                        house.status === "occupied"
                          ? "bg-red-100 text-red-600"
                          : "bg-green-100 text-green-600"
                      }`}
                    >
                      {house.status === "occupied" ? "Occupied" : "Vacant"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            {/* right side */}
            <div className="bg-white p-4 rounded-lg">
              <div className="flex flex-col gap-4 w-1/2">
                <DropDown
                  label="Descripttion"
                  options={[
                    "Plumbing",
                    "Electrical",
                    "Carpentry",
                    "Painitng",
                    "Cleaning",
                    "Maintenance",
                  ]}
                  value={form.description}
                  onChange={(val) => setForm({ ...form, description: val })}
                />
                <DropDown
                  label="Paid By"
                  options={["Tenant", "Owner"]}
                  value={form.paidBy}
                  onChange={(val) => setForm({ ...form, paidBy: val })}
                />
              </div>
              <div className="flex flex-col m-2">
                <label className="text-sm text-gray-600 mt-2">amount</label>
                <input
                  className="w-1/2 border border-gray-400 rounded-lg p-3 mt-1"
                  placeholder="Enter amount"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-5 bottom-1 absolute right-1">
          <div className="flex justify-end pr-4 py-2">
            <button className=" group px-4 py-1.5 bg-white outline  outline-blue-400  rounded-sm text-blue-500 cursor-pointer active:scale-95 transition duration-300 hover:bg-blue-700">
              <p className="relative h-6 overflow-hidden">
                <span className="block transition-transform duration-300 group-hover:-translate-y-full">
                  Download
                </span>
                <span className="absolute w-full top-full left-1/2 -translate-x-1/2 block transition-transform duration-300 group-hover:-translate-y-full">
                  Download
                </span>
              </p>
            </button>
          </div>
          <div className="flex justify-end pr-4 py-2">
            <button className=" group px-4 py-1.5 bg-white outline  outline-blue-400  rounded-sm text-blue-500 cursor-pointer active:scale-95 transition duration-300 hover:bg-blue-700">
              <p className="relative h-6 overflow-hidden">
                <span className="block transition-transform duration-300 group-hover:-translate-y-full">
                  Share
                </span>
                <span className="absolute w-full top-full left-1/2 -translate-x-1/2 block transition-transform duration-300 group-hover:-translate-y-full">
                  Share
                </span>
              </p>
            </button>
          </div>
          <div className="flex justify-end pr-4 py-2">
            <button className=" group px-4 py-1.5 bg-white outline  outline-blue-400  rounded-sm text-blue-500 cursor-pointer active:scale-95 transition duration-300 hover:bg-blue-700">
              <p className="relative h-6 overflow-hidden">
                <span className="block transition-transform duration-300 group-hover:-translate-y-full">
                  Submit
                </span>
                <span className="absolute w-full top-full left-1/2 -translate-x-1/2 block transition-transform duration-300 group-hover:-translate-y-full">
                  Submit
                </span>
              </p>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default House360Page;

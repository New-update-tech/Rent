import React from "react";
import { useState } from "React";
import Sidebar from "../components/dashboard/Sidebar";
import NewAllocation from "../components/keyhandover/NewAllocation";
import Header from "../components/dashboard/Header";
import HouseList from "../components/keyhandover/HouseList";
import houseImg from "../assets/house.png";
import DropDown from "../components/common/DropDown";
import Button from "../components/common/Button";
import { FiEdit, FiTrash2 } from "react-icons/fi";

const ManageProperty = () => {
  const [selected, setSelected] = useState(null);

  const [activeTab, setActiveTab] = useState("rent");

  const data = [
    ["Ground", "01", "Plumbing", "500", "Arul", "Owner"],
    ["1st floor", "02", "A/c", "5560", "Arun", "Owner"],
    ["2nd floor", "12", "Interior", "5050", "Madhu", "Tenant"],
    ["3rd floor", "11", "Electrical", "630", "Jasmine", "Tenant"],
    ["4th floor", "05", "Parking", "5500", "Mithun", "Owner"],
    ["5th floor", "06", "Vehicle", "500", "Prakash", "Tenant"],
    ["6th floor", "04", "Water", "220", "Mary", "Owner"],
    ["Ground", "08", "Electronics", "500", "Chris", "Owner"],
    ["2nd floor", "09", "A/c", "5560", "Jegan", "Tenant"],
    ["@nd floor", "13", "Fuel", "500", "Arul", "Owner"],
    ["Ground", "01", "Plumbing", "500", "Arul", "Owner"],
    ["Ground", "01", "Plumbing", "500", "Arul", "Owner"],
    ["Ground", "01", "Plumbing", "500", "Arul", "Owner"],
    ["Ground", "01", "Plumbing", "500", "Arul", "Owner"],
    ["Ground", "01", "Plumbing", "500", "Arul", "Owner"],
    ["Ground", "01", "Plumbing", "500", "Arul", "Owner"],
    ["Ground", "01", "Plumbing", "500", "Arul", "Owner"],
  ];

  const headers = [
    "Floor",
    "No",
    "Expense",
    "Amount",
    "Tenant name",
    "Paid by",
    "Edit",
    "Delete",
  ];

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

  const handleEdit = (index) => {
    console.log("Edit row:", index);
  };

  const handleDelete = (index) => {
    console.log("Delete row:", index);
  };

  return (
    <>
      <div className="flex h-screen bg-[#F3F2F9]">
        <Sidebar />
        <div className="flex-1 flex flex-col ml-64">
          <Header title="Manage property" showBack={true} />
          <div className="flex justify-between px-45 py-2 border-gray-200 rounded-md mt-2 overflow-hidden w-full max-w-310  bg-white mx-auto">
            <button
              onClick={() => setActiveTab("rent")}
              className={`px-6 py-0.5 text-sm font-medium ${
                activeTab === "rent"
                  ? "bg-white border-b-3 border-blue-500"
                  : "text-gray-500"
              }`}
            >
              Rent
            </button>

            <button
              onClick={() => setActiveTab("expense")}
              className={`px-6 py-0.5 text-sm font-medium ${
                activeTab === "expense"
                  ? "bg-white border-b-3 border-blue-500"
                  : "text-gray-500"
              }`}
            >
              Expense
            </button>
          </div>

          {/* content */}
          <div>
            {activeTab === "rent" && (
              <>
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
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 my-4 mx-5 h-[50vh]">
                  {/* left side */}
                  <div className="bg-white p-4 rounded-lg ">
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 py-5">
                      {houses.map((house) => (
                        <div
                          key={house.id}
                          onClick={() => setSelected(house.id)}
                          className={`relative cursor-pointer rounded-lg border p-2 flex items-center justify-center transition
                                  ${
                                    selected === house.id
                                      ? "border-blue-600 bg-[#068C78]"
                                      : "border-gray-200 hover:border-blue-400 hover:shadow-md"
                                  }
                                  `}
                        >
                          {/* 🏠 House Image */}
                          <img
                            src={houseImg}
                            alt="house"
                            className="w-16 h-16"
                          />

                          {/* 🔢 Count Badge */}
                          <div className="absolute -top-2 -right-2 bg-white border border-gray-300 text-xs w-6 h-6 flex items-center justify-center rounded-full shadow">
                            {house.count}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* right side */}
                  <div className="bg-white p-4 rounded-lg h-full overflow-y-auto">
                    {[
                      "Tenant name",
                      "Total members",
                      "Key received date",
                      "Age at residing",
                      "Pending rent amount",
                      "Current month rent",
                      "Current month rent paid",
                      "Received amount",
                      "Property number",
                      "EB number",
                      "Tax number",
                      "Water number",
                    ].map((field) => (
                      <div key={field} className="flex flex-col m-2">
                        <label className="text-sm text-gray-600 mt-2">
                          {field}
                        </label>
                        <input
                          className="w-2/3 border rounded-lg p-3 mt-1"
                          placeholder={`Enter ${field.toLowerCase()}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {activeTab === "expense" && (
            <>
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
              <div className="mx-auto w-310 overflow-x-auto py-2 h-[60vh]">
                <table className="min-w-225 border border-gray-300 text-sm text-center">
                  {/* Header */}
                  <thead className="bg-[#E2E4FF]">
                    <tr>
                      {headers.map((head, i) => (
                        <th
                          key={i}
                          className="border border-gray-300 px-4 py-2 font-semibold whitespace-nowrap"
                        >
                          {head}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  {/* Body */}
                  <tbody>
                    {data.map((row, i) => (
                      <tr key={i} className="bg-white hover:bg-blue-100">
                        {row.map((cell, j) => (
                          <td
                            key={j}
                            className="border border-gray-300 px-4 py-1.5 whitespace-nowrap"
                          >
                            {cell}
                          </td>
                        ))}

                        {/* ✅ Edit Column */}
                        <td className="border border-gray-300 text-center">
                          <FiEdit
                            className="text-blue-500 cursor-pointer mx-auto hover:scale-110"
                            onClick={() => handleEdit(i)}
                          />
                        </td>

                        {/* ✅ Delete Column */}
                        <td className="border border-gray-300 text-center">
                          <FiTrash2
                            className="text-red-500 cursor-pointer mx-auto hover:scale-110"
                            onClick={() => handleDelete(i)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
        {/* <div className="flex justify-end gap-5 bottom-1 absolute right-1">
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
        </div> */}
      </div>
    </>
  );
};

export default ManageProperty;

import React from "react";
import { useState } from "react";
import Sidebar from "../components/dashboard/Sidebar";
import NewAllocation from "../components/keyhandover/NewAllocation";
import Header from "../components/dashboard/Header";
import HouseList from "../components/keyhandover/HouseList";
import DropDown from "../components/common/DropDown";
import { MdOutlineFileDownload } from "react-icons/md";
import { FaRegShareSquare } from "react-icons/fa";
import Button from "../components/common/Button";

const SendOffKeyPage = (text) => {
  const data = [["50,000", "12,500", "37,500"]];

  const headers = ["Advance", "Tenant payable", "Tenant collectible"];
  const [form, setForm] = useState({
    houseLocation: "",
    tenantName: "",
    vacantHouseNumber: "",
  });
  return (
    <div className="flex h-full bg-[#F3F2F9]">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Header title="Sendoff key handover" showBack={true} />
        <div className="  mx-auto pl-6 pt-6 bg-white rounded-md w-full max-w-310 shadow-sm mt-2">
          <div className="flex flex-col gap-4 w-2/5">
            <DropDown
              label="House Location"
              options={[
                "Mettupalayam",
                "Karamadai",
                "Sirumugai",
                "MGR Nagar",
                "Teachers colony",
                "Annur",
              ]}
              value={form.houseLocation}
              onChange={(val) => setForm({ ...form, houseLocation: val })}
            />
            <DropDown
              label="Tenant Name"
              options={["Arun", "Bala", "Karhtik", "MGR", "Siva", "Anu"]}
              value={form.tenantName}
              onChange={(val) => setForm({ ...form, tenantName: val })}
            />
            <DropDown
              label="Vacant House Number"
              options={["001", "002", "003", "004", "005", "006"]}
              value={form.vacantHouseNumber}
              onChange={(val) => setForm({ ...form, vacantHouseNumber: val })}
            />
          </div>
          <div className="flex gap-4 right-85 bottom- absolute  ">
            <div className=" border-blue-400 border-2 p-2 rounded-sm hover:bg-gray-100">
              <MdOutlineFileDownload color="#2696E7" size={16} />
            </div>
            <div className="border-2 border-blue-400 p-2 rounded-sm hover:bg-gray-100">
              <FaRegShareSquare color="#2696E7" size={14} />
            </div>
          </div>
          <div className="w-full overflow-x-auto my-10 mb-4">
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {[
            "Advance given",
            "Rent balanace",
            "Drainage",
            "Expense paid by tenant",
            "Expense paid by owner",
            "Rent balanace",
          ].map((field) => (
            <div key={field} className="flex flex-col m-2">
              <label className="text-sm text-gray-600 mt-2">{field}</label>
              <input
                className="w-1/3 border rounded-lg p-3 mt-1"
                placeholder={`Enter ${field.toLowerCase()}`}
              />
            </div>
          ))}

          <table className="min-w-225 border border-gray-300 text-sm text-center my-8">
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
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex gap-3 justify-end mb-2">
            <Button text={"Submit"} />
            <Button text={"Share"} />
            <div className="flex justify-end pr-4 py-2">
              <button className=" group px-4 py-1.5 bg-white outline  outline-blue-400  rounded-sm text-blue-500 cursor-pointer active:scale-95 transition duration-300 hover:bg-blue-700">
                <p className="relative h-6 overflow-hidden">
                  <span className="block transition-transform duration-300 group-hover:-translate-y-full">
                    + Allocate
                  </span>
                  <span className="absolute w-full top-full left-1/2 -translate-x-1/2 block transition-transform duration-300 group-hover:-translate-y-full">
                    + Allocate
                  </span>
                </p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SendOffKeyPage;

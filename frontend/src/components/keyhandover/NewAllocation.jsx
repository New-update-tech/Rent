import React from "react";
import { useState } from "react";
import DropDown from "../common/DropDown";
import { MdOutlineFileDownload } from "react-icons/md";
import { FaRegShareSquare } from "react-icons/fa";
import Button from "../common/Button";

const NewAllocation = (text) => {
  const data = [["Anitha", "5462136541", "08"]];

  const headers = ["Name", "Phone number", "Total members"];
  const [form, setForm] = useState({
    houseLocation: "",
    tenantName: "",
    vacantHouseNumber: "",
  });
  return (
    <div className="  mx-auto p-6 bg-white rounded-md w-full max-w-310 shadow-sm mt-4">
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
        <div className=" border-blue-400 border-2 p-2 rounded-sm">
          <MdOutlineFileDownload color="#2696E7" size={23} />
        </div>
        <div className="border-2 border-blue-400 p-2 rounded-sm">
          <FaRegShareSquare color="#2696E7" size={20} />
        </div>
      </div>
      <div className="w-full overflow-x-auto my-13">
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
      <Button text={"Submit"} />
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
  );
};

export default NewAllocation;

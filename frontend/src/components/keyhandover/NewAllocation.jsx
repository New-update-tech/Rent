import React, { useState } from "react";
import DropDown from "../common/DropDown";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const NewAllocation = () => {
  const headers = [
    "Name",
    "Phone Number",
    "Total Members",
    "House Location",
    "House No",
    "Key Handover Date",
  ];

  // form state
  const [form, setForm] = useState({
    tenantName: "",
    houseLocation: "",
    vacantHouseNumber: "",
    phone: "",
    members: "",
  });

  const [startDate, setStartDate] = useState(new Date());

  // table rows
  const [tableData, setTableData] = useState([]);

  // handle allocate
  const handleAllocate = () => {
    const newRow = [
      form.tenantName,
      form.phone,
      form.members,
      form.houseLocation,
      form.vacantHouseNumber,
      startDate.toLocaleDateString(),
    ];

    setTableData([...tableData, newRow]);

    // reset form
    setForm({
      tenantName: "",
      houseLocation: "",
      vacantHouseNumber: "",
      phone: "",
      members: "",
    });

    setStartDate(new Date());
  };

  return (
    <div className="mx-auto p-6 bg-white rounded-md w-full max-w-310 shadow-sm mt-4">
      {/* Form */}
      <div className="grid grid-cols-2 gap-10 mb-10 w-4/5">
        {/* Tenant Name */}
        <DropDown
          label="Tenant Name"
          options={["Arun", "Bala", "Karthik", "MGR", "Siva", "Anu"]}
          value={form.tenantName}
          onChange={(val) => setForm({ ...form, tenantName: val })}
        />

        {/* House Location */}
        <DropDown
          label="House Location"
          options={[
            "Mettupalayam",
            "Karamadai",
            "Sirumugai",
            "MGR Nagar",
            "Teachers Colony",
            "Annur",
          ]}
          value={form.houseLocation}
          onChange={(val) => setForm({ ...form, houseLocation: val })}
        />

        {/* Vacant House Number */}
        <DropDown
          label="Vacant House Number"
          options={["001", "002", "003", "004", "005", "006"]}
          value={form.vacantHouseNumber}
          onChange={(val) => setForm({ ...form, vacantHouseNumber: val })}
        />

        {/* Date */}
        <div>
          <label className="text-sm text-gray-600">Key handover date</label>

          <DatePicker
            selected={startDate}
            onChange={(date) => setStartDate(date)}
            className="w-full border rounded-lg p-3 mt-1 border-gray-400"
          />
        </div>

        {/* Phone */}
        <div>
          <label className="text-sm text-gray-600">Phone Number</label>

          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full border rounded-lg p-3 mt-1 border-gray-400"
            placeholder="Enter phone"
          />
        </div>

        {/* Members */}
        <div>
          <label className="text-sm text-gray-600">Total Member</label>

          <input
            value={form.members}
            onChange={(e) => setForm({ ...form, members: e.target.value })}
            className="w-full border rounded-lg p-3 mt-1 border-gray-400"
            placeholder="Enter members"
          />
        </div>
      </div>

      {/* Table */}
      <div className="w-full overflow-x-auto mt-10">
        <table className="min-w-full border border-gray-300 text-sm text-center">
          <thead className="bg-[#E2E4FF]">
            <tr>
              {headers.map((head, i) => (
                <th
                  key={i}
                  className="border border-gray-300 px-4 py-2 font-semibold"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {tableData.length > 0 ? (
              tableData.map((row, i) => (
                <tr key={i} className="bg-white hover:bg-blue-100">
                  {row.map((cell, j) => (
                    <td key={j} className="border border-gray-300 px-4 py-2">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={headers.length} className="py-4 text-gray-400">
                  No Data Added
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Button */}
      <div className="flex justify-end pr-4 py-4">
        <button
          onClick={handleAllocate}
          className="px-5 py-2 border border-blue-400 rounded-md text-blue-500 hover:bg-blue-500 hover:text-white transition"
        >
          + Allocate
        </button>
      </div>
    </div>
  );
};

export default NewAllocation;

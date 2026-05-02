import React from "react";
import { ArrowLeft, Upload } from "lucide-react";
import { useEffect } from "react";
import UploadFile from "./UploadFile";
import { FaCamera } from "react-icons/fa";
import Button from "../common/Button";
import DropDown from "../common/DropDown";
import CheckBox from "../common/Checkbox";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdOutlineFileDownload } from "react-icons/md";
import { FaRegShareSquare } from "react-icons/fa";

const TenantSummery = ({ text, fecility }) => {
  const navigate = useNavigate();
  const data = [
    [
      "1-1-2025",
      "Paid",
      "No",
      "Good",
      "No",
      "Yes",
      "No",
      "Plumbing work",
      "450",
      "No",
      "Yes",
      "05",
      "Nill",
      "Good",
    ],
    [
      "2-1-2025",
      "Not Paid",
      "Yes",
      "Not Good",
      "Yes",
      "Yes",
      "No",
      "Air conditioning",
      "350",
      "Yes",
      "No",
      "05",
      "Nill",
      "Good",
    ],
    [
      "3-1-2025",
      "Paid",
      "No",
      "Good",
      "No",
      "Yes",
      "No",
      "Electrical work",
      "250",
      "No",
      "No",
      "05",
      "Nill",
      "Good",
    ],
    [
      "4-1-2025",
      "Not Paid",
      "Yes",
      "Not Good",
      "Yes",
      "Yes",
      "Yes",
      "Painting",
      "500",
      "Yes",
      "Yes",
      "05",
      "Nill",
      "Not Good",
    ],
    [
      "5-1-2025",
      "Not Paid",
      "No",
      "Good",
      "No",
      "No",
      "No",
      "General maintenance",
      "300",
      "No",
      "No",
      "05",
      "Nill",
      "Good",
    ],
    [
      "6-1-2025",
      "Not Paid",
      "Yes",
      "Not Good",
      "No",
      "Yes",
      "Yes",
      "Pest control",
      "150",
      "Yes",
      "Yes",
      "05",
      "Nill",
      "Not Good",
    ],
    [
      "7-1-2025",
      "Paid",
      "No",
      "Good",
      "No",
      "No",
      "No",
      "Gardening",
      "200",
      "No",
      "No",
      "05",
      "Nill",
      "Good",
    ],
    [
      "8-1-2025",
      "Paid",
      "Yes",
      "Not Good",
      "No",
      "No",
      "Yes",
      "Roof repair",
      "600",
      "Yes",
      "No",
      "05",
      "Nill",
      "Not Good",
    ],
    [
      "9-1-2025",
      "Paid",
      "No",
      "Good",
      "No",
      "Yes",
      "No",
      "Flooring work",
      "400",
      "No",
      "Yes",
      "05",
      "Nill",
      "Good",
    ],
    [
      "10-1-2025",
      "Not Paid",
      "Yes",
      "Good",
      "Yes",
      "No",
      "Yes",
      "Window repair",
      "350",
      "Yes",
      "Yes",
      "05",
      "Nill",
      "Good",
    ],
    [
      "11-1-2025",
      "Paid",
      "No",
      "Good",
      "Yes",
      "Yes",
      "No",
      "Door repair",
      "250",
      "No",
      "No",
      "05",
      "Nill",
      "Good",
    ],
    [
      "12-1-2025",
      "Paid",
      "Yes",
      "Good",
      "No",
      "No",
      "Yes",
      "Appliance repair",
      "300",
      "Yes",
      "No",
      "05",
      "Nill",
      "Not Good",
    ],
    [
      "13-1-2025",
      "Not Paid",
      "No",
      "Not Good",
      "Yes",
      "Yes",
      "No",
      "Plumbing work",
      "450",
      "No",
      "Yes",
      "05",
      "Nill",
      "Good",
    ],
    [
      "13-1-2025",
      "Not Paid",
      "No",
      "Not Good",
      "Yes",
      "Yes",
      "No",
      "Plumbing work",
      "450",
      "No",
      "Yes",
      "05",
      "Nill",
      "Good",
    ],
    [
      "6-1-2025",
      "Not Paid",
      "Yes",
      "Not Good",
      "No",
      "Yes",
      "Yes",
      "General maintenance",
      "300",
      "Yes",
      "Yes",
      "05",
      "Nill",
      "Not Good",
    ],
    [
      "7-1-2025",
      "Paid",
      "No",
      "Good",
      "No",
      "No",
      "No",
      "Gardening",
      "200",
      "No",
      "No",
      "05",
      "Nill",
      "Good",
    ],
    [
      "8-1-2025",
      "Paid",
      "Yes",
      "Not Good",
      "No",
      "No",
      "Yes",
      "Roof repair",
      "600",
      "Yes",
      "No",
      "05",
      "Nill",
      "Not Good",
    ],
    [
      "9-1-2025",
      "Paid",
      "No",
      "Good",
      "No",
      "Yes",
      "No",
      "Flooring work",
      "400",
      "No",
      "Yes",
      "05",
      "Nill",
      "Good",
    ],
    [
      "10-1-2025",
      "Not Paid",
      "Yes",
      "Good",
      "Yes",
      "No",
      "Yes",
      "Window repair",
      "350",
      "Yes",
      "Yes",
      "05",
      "Nill",
      "Good",
    ],

    [
      "7-1-2025",
      "Paid",
      "No",
      "Good",
      "No",
      "No",
      "No",
      "Gardening",
      "200",
      "No",
      "No",
      "05",
      "Nill",
      "Good",
    ],
    [
      "8-1-2025",
      "Paid",
      "Yes",
      "Not Good",
      "No",
      "No",
      "Yes",
      "Roof repair",
      "600",
      "Yes",
      "No",
      "05",
      "Nill",
      "Not Good",
    ],
  ];

  const headers = [
    "Key handover date",
    "First month rent paid",
    "On-time",
    "Phone call response",
    "Within grace period",
    "Over due",
    "Expence",
    "Expence work",
    "Paid",
    "Added in advance",
    "Conflicts",
    "House number",
    "Remarks",
    "General conduct",
  ];

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => (document.body.style.overflow = "auto");
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 🔥 Overlay */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={() => navigate("/dashboard")}
      ></div>

      {/* 🔥 Main Container */}
      <div className="relative bg-white w-[95%] max-w-7xl h-[95vh] rounded-2xl shadow-xl z-10 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex justify-between gap-4 px-6 py-3 border-b">
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 px-3 py-1 border rounded-lg hover:bg-gray-100"
            >
              <ArrowLeft size={15} />
              Back
            </button>

            <h2 className="text-base font-medium">Tenant Summery</h2>
          </div>

          <div className="flex gap-2">
            <MdOutlineFileDownload color="blue" size={26} />
            <FaRegShareSquare color="blue" size={20} />
          </div>
        </div>
        <div className="flex flex-col p-4 ">
          <label>Tenant Name</label>
          <input
            type="text"
            placeholder="Enter tenant name"
            className="w-55 border border-gray-400 rounded-lg p-2 mt-1"
          />
        </div>
        {/* table */}
        <div className="w-full overflow-auto ">
          <table className="min-w-225 border border-gray-300 text-sm text-center">
            {/* Header */}
            <thead className="bg-[#E2E4FF] sticky top-0  z-10">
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
      </div>
    </div>
  );
};

export default TenantSummery;

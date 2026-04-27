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

const AgreementDetails = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    rentType: "",
    vacateIntimate: "",
  });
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
      <div className="relative bg-white w-[95%] max-w-5xl h-[90vh] rounded-2xl shadow-xl z-10 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-4 px-6 py-4 border-b">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 px-3 py-1 border rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft size={15} />
            Back
          </button>

          <h2 className="text-base font-medium">Add Aggreement details</h2>
        </div>

        {/* Scrollable Form */}
        <div className="flex-1 overflow-y-auto overflow-x-visible p-6 scroll-smooth pb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name */}
            {[
              "Choose date",
              "Tenant name",
              "House number",
              "Advance",
              "Rent",
              "Rent date",
              "Rent grace period",
            ].map((field) => (
              <div key={field}>
                <label className="text-sm text-gray-600">{field}</label>
                <input
                  className="w-full border rounded-lg p-3 mt-1"
                  placeholder={`Enter ${field.toLowerCase()}`}
                />
              </div>
            ))}

            {/* Nationality 2 */}
            <DropDown
              label="Rent Type"
              options={["Daily", "Weekly", "Monthly", "Yearly"]}
              value={form.rentType}
              onChange={(val) => setForm({ ...form, rentType: val })}
            />
            <DropDown
              label="Vacate Intimate"
              options={[
                "5 Days Before",
                "10 Days Before",
                "One month Before",
                "Two month before",
                "Five month before",
              ]}
              value={form.vacateIntimate}
              onChange={(val) => setForm({ ...form, vacateIntimate: val })}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgreementDetails;

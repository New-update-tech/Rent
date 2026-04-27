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

const AddHouseDetails = ({ text, fecility }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    rentType: "",
    vacateIntimate: "",
    advance: "",
    direction: "",
    floor: "",
    roomType: "",
    maintenance: "",
    suitableFor: "",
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

          <h2 className="text-base font-medium">Add house details</h2>
        </div>

        {/* Scrollable Form */}
        <div className="flex-1 overflow-y-auto overflow-x-visible p-6 scroll-smooth">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name */}
            {[
              "House Number",
              "Address",
              "Door number",
              "Landmark",
              " city",
              "EB number",
              " State",
              "Property tax number",
              " pincode",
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
            <DropDown
              label="Advance"
              options={[
                "10,000",
                "20,000",
                "25,000",
                "30,000",
                "35,000",
                "40,000",
                "45,000",
                "50,000",
                "60,000",
                "1,00,000",
              ]}
              value={form.advance}
              onChange={(val) => setForm({ ...form, advance: val })}
            />

            <DropDown
              label="Direction"
              options={[
                "East",
                "West",
                "South",
                "North",
                "Southeast",
                "Northeast",
                "Sounthwest",
                "NorthWest",
              ]}
              value={form.direction}
              onChange={(val) => setForm({ ...form, direction: val })}
            />
            <DropDown
              label="Floor"
              options={[
                "Ground floor",
                "1st floor",
                "2nd floor",
                "3rd floor",
                "4th floor",
                "5th floor",
                "6th floor",
                "7th floor",
              ]}
              value={form.floor}
              onChange={(val) => setForm({ ...form, floor: val })}
            />
            <DropDown
              label="Room Type"
              options={["1 BHK", "2 BHK", "3 BHK", "4 BHK"]}
              value={form.roomType}
              onChange={(val) => setForm({ ...form, roomType: val })}
            />
            <DropDown
              label="Maintenance"
              options={[
                "Plumbing",
                "Electrical",
                "Cleaning",
                "Security",
                "Gardening",
                "Pest Control",
                "Appliance Repair",
                "Patch and repaint walls",
                "General Interior maintenance",
                "Exterior maintenance",
                "Roof repair",
                "Flooring repair",
                "other",
              ]}
              value={form.maintenance}
              onChange={(val) =>
                setForm((prev) => ({ ...prev, maintenance: val }))
              }
            />
            <DropDown
              label="Suitable For"
              options={[
                "Nuclear family",
                "Joint family",
                "Couples",
                "Elderly",
                "Bachelors",
                "Bachelorette",
                "Students",
                "Working professionals",
                "Shared or group living",
                "Temporary or short-term stays",
                "General Interior maintenance",
              ]}
              value={form.suitableFor}
              onChange={(val) =>
                setForm((prev) => ({ ...prev, suitableFor: val }))
              }
            />
          </div>
          <div className="mt-5 mb-2.5">
            <p>Living Facilities</p>
            <div className=" grid grid-cols-2  gap-3 mt-3">
              <CheckBox fecility="Drinking water" />
              <CheckBox fecility="RO water hot and cold" />
              <CheckBox fecility="Corporation water" />
              <CheckBox fecility="Gas connection" />
              <CheckBox fecility="Waste disposal system" />
              <CheckBox fecility="Air conditioning or ceiling fans" />
              <CheckBox fecility="Heating system" />
              <CheckBox fecility="Invertor or generator" />
              <CheckBox fecility="Internet/wifi access" />
              <CheckBox fecility="House keeping services" />
              <CheckBox fecility="Safety & Security" />
              <CheckBox fecility="CCTV surveillance" />
              <CheckBox fecility="Emergency exit signage" />
              <CheckBox fecility="Garden or play area" />
              <CheckBox fecility="Parking space" />
              <CheckBox fecility="Elevator or lift access" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddHouseDetails;

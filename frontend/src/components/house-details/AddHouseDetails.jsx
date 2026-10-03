import React from "react";
import { ArrowLeft, Upload } from "lucide-react";
import { useEffect } from "react";
import UploadFile from "../tenant-details/UploadFile";
import { FaCamera } from "react-icons/fa";
import Button from "../common/Button";
import DropDown from "../common/DropDown";
import CheckBox from "../common/Checkbox";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const AddHouseDetails = ({ text, fecility }) => {
  const navigate = useNavigate();

  const tamilNaduDistricts = [
    "Ariyalur",
    "Chengalpattu",
    "Chennai",
    "Coimbatore",
    "Cuddalore",
    "Dharmapuri",
    "Dindigul",
    "Erode",
    "Kallakurichi",
    "Kanchipuram",
    "Kanyakumari",
    "Karur",
    "Krishnagiri",
    "Madurai",
    "Mayiladuthurai",
    "Nagapattinam",
    "Namakkal",
    "Nilgiris",
    "Perambalur",
    "Pudukkottai",
    "Ramanathapuram",
    "Ranipet",
    "Salem",
    "Sivaganga",
    "Tenkasi",
    "Thanjavur",
    "Theni",
    "Thoothukudi",
    "Tiruchirappalli",
    "Tirunelveli",
    "Tirupattur",
    "Tiruppur",
    "Tiruvallur",
    "Tiruvannamalai",
    "Tiruvarur",
    "Vellore",
    "Viluppuram",
    "Virudhunagar",
  ];

  const [form, setForm] = useState({
    houseNumber: "",
    address: "",
    doorNumber: "",
    landmark: "",
    city: "",
    ebNumber: "",
    district: "",
    state: "",
    propertyTaxNumber: "",
    pincode: "",
    rentAmount: "",
    rentType: "",
    vacateIntimate: "",
    advance: "",
    direction: "",
    floor: "",
    roomType: "",
    maintenance: "",
    suitableFor: "",

    amenities: {
      drinkingWater: false,
      roWater: false,
      corporationWater: false,
      gasConnection: false,
      wasteDisposalSystem: false,
      airConditioning: false,
      heatingSystem: false,
      inverter: false,
      wifi: false,
      housekeeping: false,
      security: false,
      cctv: false,
      emergencyExit: false,
      garden: false,
      parking: false,
      elevator: false,
    },
  });

  //input handler
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  //checkbox handler
  const handleCheckbox = (name, checked) => {
    setForm((prev) => ({
      ...prev,
      amenities: {
        ...prev.amenities,
        [name]: checked,
      },
    }));
  };

  //

  const handleSubmit = async () => {
    try {
      await axios.post(
        "https://rentapp-api-vxdq.onrender.com/api/house/add",
        form,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      console.log("🏠 FINAL FORM:", form);
      alert("House added successfully");

      navigate("/house-list-table");
    } catch (error) {
      console.log(error);
      console.log(error.response?.data);

      alert(error.response?.data?.message || "Error adding house");
    }
  };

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
              { label: "House Number", name: "houseNumber" },
              { label: "Address", name: "address" },
              { label: "Door Number", name: "doorNumber" },
              { label: "Landmark", name: "landmark" },
              { label: "City", name: "city" },
              { label: "EB Number", name: "ebNumber" },
              { label: "State", name: "state" },
              { label: "Property Tax Number", name: "propertyTaxNumber" },
              { label: "Pincode", name: "pincode" },
              { label: "Rent Amount", name: "rentAmount" },
            ].map((field) => (
              <div key={field.name}>
                <label className="text-sm text-gray-600">{field.label}</label>

                <input
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3 mt-1"
                  placeholder={`Enter ${field.label}`}
                />
              </div>
            ))}

            <DropDown
              label="Select District"
              options={tamilNaduDistricts}
              value={form.district}
              onChange={(val) => setForm({ ...form, district: val })}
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
              <CheckBox
                label="Drinking water"
                name="drinkingWater"
                onChange={handleCheckbox}
              />
              <CheckBox
                label="RO water hot and cold"
                name="roWater"
                onChange={handleCheckbox}
              />
              <CheckBox label="Corporation water" name="corporationWater" />
              <CheckBox label="Gas connection" name="gasConnection" />
              <CheckBox
                label="Waste disposal system"
                name="wasteDisposalSystem"
                onChange={handleCheckbox}
              />
              <CheckBox
                label="Air conditioning or ceiling fans"
                name="airConditioning"
                onChange={handleCheckbox}
              />
              <CheckBox
                label="Heating system"
                name="heatingSystem"
                onChange={handleCheckbox}
              />
              <CheckBox
                label="Invertor or generator"
                name="inverter"
                onChange={handleCheckbox}
              />
              <CheckBox
                label="Internet/wifi access"
                name="wifi"
                onChange={handleCheckbox}
              />
              <CheckBox
                label="House keeping services"
                name="housekeeping"
                onChange={handleCheckbox}
              />
              <CheckBox
                label="Safety & Security"
                name="security"
                onChange={handleCheckbox}
              />
              <CheckBox
                label="CCTV surveillance"
                name="cctv"
                onChange={handleCheckbox}
              />
              <CheckBox
                label="Emergency exit signage"
                name="emergencyExit"
                onChange={handleCheckbox}
              />
              <CheckBox
                label="Garden or play area"
                name="garden"
                onChange={handleCheckbox}
              />
              <CheckBox
                label="Parking space"
                name="parking"
                onChange={handleCheckbox}
              />
              <CheckBox
                label="Elevator or lift access"
                name="elevator"
                onChange={handleCheckbox}
              />
            </div>
          </div>
          <button
            onClick={handleSubmit}
            className="w-full bg-blue-600 text-white py-3 rounded-lg my-3"
          >
            Save house
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddHouseDetails;

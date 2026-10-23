import React, { useEffect, useState } from "react";
import { ArrowLeft, Plus, Minus, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import CheckBox from "../common/Checkbox";
import DropDown from "../common/DropDown";
import { useAuth } from "@clerk/clerk-react";
import useApi from "../../hook/useApi";

const AddHouseDetails = () => {
  const api = useApi();
  const navigate = useNavigate();
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [loading, setLoading] = useState(false);
  const { getToken, isSignedIn } = useAuth();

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
    propertyName: "",
    houseNumber: "",
    doorNumber: "",
    propertyRemarks: "",
    roomType: "",
    propertyType: "",
    suitableFor: "",
    address: "",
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
    maintenance: "",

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

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckbox = (name, checked) => {
    setForm((prev) => ({
      ...prev,
      amenities: {
        ...prev.amenities,
        [name]: checked,
      },
    }));
  };

  const handleDropdownChange = (name, value) => {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.count("Add house submit triggered");

    // Prevent repeated submissions.
    if (loading) return;

    // Validate only the six mandatory fields.
    const requiredFields = [
      ["houseNumber", "House Number"],
      ["doorNumber", "Door Number"],
      ["city", "City"],
      ["district", "District"],
      ["state", "State"],
      ["rentAmount", "Rent Amount"],
    ];

    for (const [name, label] of requiredFields) {
      if (!String(form[name] ?? "").trim()) {
        alert(`Please enter or select ${label}.`);
        return;
      }
    }

    try {
      setLoading(true);

      console.log("🏠 FINAL FORM:", form);

      if (!isSignedIn) {
        alert("Please log in before adding a house.");
        return;
      }

      const token = await getToken();

      if (!token) {
        alert("Your login session has expired. Please log in again.");
        return;
      }

      console.log("Clerk signed in:", isSignedIn);
      console.log("Clerk token received:", Boolean(token));

      const authResponse = await fetch("/api/auth-test", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const authText = await authResponse.text();

      console.log("Auth test URL:", authResponse.url);
      console.log("Auth test status:", authResponse.status);
      console.log(
        "Auth test content type:",
        authResponse.headers.get("content-type"),
      );
      console.log("Auth test response:", authText);

      if (!authResponse.ok) {
        throw new Error(
          `Authentication test failed: HTTP ${authResponse.status}`,
        );
      }

      let authResult;

      try {
        authResult = JSON.parse(authText);
      } catch {
        throw new Error(
          "The authentication test returned HTML or invalid JSON. Check the Vite proxy and backend route.",
        );
      }

      console.log("Auth test result:", authResult);

      await api.post("/api/house/add", form, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      alert("House added successfully");
      navigate("/house-list-table");
    } catch (error) {
      console.error("Error adding house:", error);
      console.error("Server response:", error.response?.data);

      alert(error.response?.data?.message || "Error adding house");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full min-w-0 border border-gray-900 rounded-xl px-4 py-4 mt-2 text-base outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500";
const basicFields = [
  {
    label: "Property Name",
    name: "propertyName",
    placeholder: "Enter Property Name",
    required: true,
  },
  {
    label: "House Number",
    name: "houseNumber",
    placeholder: "Enter House Number",
    required: true,
  },
  {
    label: "Door Number",
    name: "doorNumber",
    placeholder: "Enter Door Number",
    required: true,
  },
  {
    label: "Property Remarks",
    name: "propertyRemarks",
    placeholder: "Enter Property Remarks (Optional)",
    required: false,
  },
  {
    label: "Room Type",
    name: "roomType",
    placeholder: "Select Room Type",
    required: true,
    options: ["1 BHK", "2 BHK", "3 BHK", "4 BHK"],
  },
  {
    label: "Property Type",
    name: "propertyType",
    placeholder: "Select Property Type (Optional)",
    required: false,
    options: ["Residential", "Commercial", "Hotel"],
  },
  {
    label: "Suitable For",
    name: "suitableFor",
    placeholder: "Select Suitable For",
    required: true,
    options: [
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
    ],
  },
];
  const basicFieldss = [
    {
      label: "House Number",
      name: "houseNumber",
      placeholder: "Enter House Number",
    },
    {
      label: "Door Number",
      name: "doorNumber",
      placeholder: "Enter Door Number",
    },
    {
      label: "City",
      name: "city",
      placeholder: "Enter City",
    },
    {
      label: "Rent Amount",
      name: "rentAmount",
      placeholder: "Enter Rent Amount",
      type: "number",
    },
  ];

  const optionalFields = [
    {
      label: "Street / Address",
      name: "address",
      placeholder: "Enter Street / Address",
    },
    {
      label: "City",
      name: "city",
      placeholder: "Enter City",
    },
    {
      label: "State",
      name: "state",
      placeholder: "Enter State",
    },
    {
      label: "Landmark",
      name: "landmark",
      placeholder: "Enter Landmark",
    },
    {
      label: "Pincode",
      name: "pincode",
      placeholder: "Enter Pincode",
    },
    {
      label: "EB Number",
      name: "ebNumber",
      placeholder: "Enter EB Number",
    },
    {
      label: "Property Tax Number",
      name: "propertyTaxNumber",
      placeholder: "Enter Property Tax Number",
    },
    {
      label: "Pincode",
      name: "pincode",
      placeholder: "Enter Pincode",
    },
  ];

  const selectField = (label, name, options) => (
    <div key={name} className="min-w-0">
      <label className="text-base text-gray-600">{label}</label>

      <DropDown
        label={label}
        options={options}
        value={form[name]}
        onChange={(value) => handleDropdownChange(name, value)}
      />
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-2">
      {/* Background overlay */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={() => navigate("/dashboard")}
      />

      {/* Main modal */}
      <div className="relative z-10 flex h-[96vh] w-[98%] max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl sm:h-[92vh] sm:w-[96%]">
        {/* Header */}
        <div className="flex shrink-0 items-center gap-4 border-b border-gray-300 px-6 py-5">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 rounded-xl border border-gray-900 px-4 py-2 hover:bg-gray-100"
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <h2 className="flex items-center gap-2 text-lg font-semibold text-black">
            <Home size={21} className="text-orange-500" />
            Add House Details
          </h2>
        </div>

        {/* Scrollable form */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-7"
        >
          {/* Basic details */}
          <div className="grid grid-cols-1 gap-x-7 gap-y-7 md:grid-cols-2">
            {basicFields.map((field) => (
              <div key={field.name} className="min-w-0">
                <label htmlFor={field.name} className="text-base text-gray-600">
                  {field.label}
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <input
                  id={field.name}
                  name={field.name}
                  type={field.type || "text"}
                  min={field.type === "number" ? "0" : undefined}
                  step={field.type === "number" ? "any" : undefined}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  className={inputClass}
                  required
                />
              </div>
            ))}

            {/* District */}
            <div className="min-w-0">
              <label className="text-base text-gray-600">
                District
                <span className="ml-1 text-red-500">*</span>
              </label>

              <DropDown
                label="Select District"
                options={tamilNaduDistricts}
                value={form.district}
                onChange={(value) => handleDropdownChange("district", value)}
              />
            </div>

            {/* State */}
            <div className="min-w-0">
              <label htmlFor="state" className="text-base text-gray-600">
                State
                <span className="ml-1 text-red-500">*</span>
              </label>

              <input
                id="state"
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="Enter State"
                className={inputClass}
                required
              />
            </div>
          </div>

          {/* Divider */}
          <div className="my-7 border-t border-gray-200" />

          {/* Optional details accordion */}
          <div className="mb-4 overflow-visible rounded-xl bg-gray-50">
            <button
              type="button"
              onClick={() => setShowMoreDetails((prev) => !prev)}
              aria-expanded={showMoreDetails}
              className="flex w-full items-center justify-between rounded-xl px-5 py-5 text-left text-lg font-semibold text-gray-800 hover:bg-gray-100"
            >
              <span>More Details (Optional)</span>

              {showMoreDetails ? <Minus size={22} /> : <Plus size={22} />}
            </button>

            {showMoreDetails && (
              <div className="border-t border-gray-200 p-5">
                {/* Additional text fields */}
                <div className="grid grid-cols-1 gap-x-7 gap-y-6 md:grid-cols-2">
                  {optionalFields.map((field) => (
                    <div key={field.name} className="min-w-0">
                      <label
                        htmlFor={field.name}
                        className="text-base text-gray-600"
                      >
                        {field.label}
                      </label>

                      <input
                        id={field.name}
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        placeholder={field.placeholder}
                        className={inputClass}
                      />
                    </div>
                  ))}

                  {selectField("Rent Type", "rentType", [
                    "Daily",
                    "Weekly",
                    "Monthly",
                    "Yearly",
                  ])}

                  {selectField("Vacate Intimation", "vacateIntimate", [
                    "5 Days Before",
                    "10 Days Before",
                    "One month Before",
                    "Two month before",
                    "Five month before",
                  ])}

                  {selectField("Advance", "advance", [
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
                  ])}

                  {selectField("Direction", "direction", [
                    "East",
                    "West",
                    "South",
                    "North",
                    "Southeast",
                    "Northeast",
                    "Southwest",
                    "Northwest",
                  ])}

                  {selectField("Floor", "floor", [
                    "Ground floor",
                    "1st floor",
                    "2nd floor",
                    "3rd floor",
                    "4th floor",
                    "5th floor",
                    "6th floor",
                    "7th floor",
                  ])}

                  {selectField("Room Type", "roomType", [
                    "1 BHK",
                    "2 BHK",
                    "3 BHK",
                    "4 BHK",
                  ])}

                  {selectField("Maintenance", "maintenance", [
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
                    "Other",
                  ])}

                  {selectField("Suitable For", "suitableFor", [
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
                  ])}
                </div>

                {/* Amenities */}
                <div className="mt-7">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Living Facilities
                  </h3>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[
                      ["drinkingWater", "Drinking water"],
                      ["roWater", "RO water hot and cold"],
                      ["corporationWater", "Corporation water"],
                      ["gasConnection", "Gas connection"],
                      ["wasteDisposalSystem", "Waste disposal system"],
                      ["airConditioning", "Air conditioning or ceiling fans"],
                      ["heatingSystem", "Heating system"],
                      ["inverter", "Inverter or generator"],
                      ["wifi", "Internet / Wi-Fi access"],
                      ["housekeeping", "Housekeeping services"],
                      ["security", "Safety and security"],
                      ["cctv", "CCTV surveillance"],
                      ["emergencyExit", "Emergency exit signage"],
                      ["garden", "Garden or play area"],
                      ["parking", "Parking space"],
                      ["elevator", "Elevator or lift access"],
                    ].map(([name, label]) => (
                      <div key={name}>
                        <CheckBox
                          label={label}
                          name={name}
                          onChange={(checked) => handleCheckbox(name, checked)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Save button */}
          <button
            type="submit"
            disabled={loading}
            className="my-3 w-full rounded-xl bg-blue-600 py-4 text-lg font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Saving House..." : "Save House"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddHouseDetails;

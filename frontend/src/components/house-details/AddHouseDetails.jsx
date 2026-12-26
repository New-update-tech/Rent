import React, { useEffect, useState } from "react";
import { ArrowLeft, Plus, Minus, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import CheckBox from "../common/Checkbox";
import DropDown from "../common/DropDown";
import { useAuth } from "@clerk/clerk-react";
import useApi from "../../hook/useApi";

const DEFAULT_AMENITIES = {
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
};

const AddHouseDetails = ({ houseToEdit = null, onClose, onSaved }) => {
  const api = useApi();
  const navigate = useNavigate();
  const isEditing = Boolean(houseToEdit?._id);
  const [showMoreDetails, setShowMoreDetails] = useState(isEditing);
  const [loading, setLoading] = useState(false);
  const { getToken, isSignedIn } = useAuth();

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/dashboard");
    }
  };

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

  const [form, setForm] = useState(() => ({
    propertyName: houseToEdit?.propertyName ?? "",
    houseNumber: houseToEdit?.houseNumber ?? "",
    doorNumber: houseToEdit?.doorNumber ?? "",
    propertyRemarks: houseToEdit?.propertyRemarks ?? "",
    roomType: houseToEdit?.roomType ?? "",
    propertyType: houseToEdit?.propertyType ?? "",
    suitableFor: houseToEdit?.suitableFor ?? "",
    capacity: houseToEdit?.capacity ?? "",
    address: houseToEdit?.address ?? "",
    landmark: houseToEdit?.landmark ?? "",
    city: houseToEdit?.city ?? "",
    ebNumber: houseToEdit?.ebNumber ?? "",
    district: houseToEdit?.district ?? "",
    state: houseToEdit?.state ?? "",
    propertyTaxNumber: houseToEdit?.propertyTaxNumber ?? "",
    pincode: houseToEdit?.pincode ?? "",
    rentAmount: houseToEdit?.rentAmount ?? "",
    rentType: houseToEdit?.rentType ?? "",
    vacateIntimate: houseToEdit?.vacateIntimate ?? "",
    advance: houseToEdit?.advance ?? "",
    direction: houseToEdit?.direction ?? "",
    floor: houseToEdit?.floor ?? "",
    maintenance: houseToEdit?.maintenance ?? "",

    amenities: {
      ...DEFAULT_AMENITIES,
      ...(houseToEdit?.amenities || {}),
    },
  }));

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

  const isSharedGroupLiving = (value) => {
    const lower = String(value || "")
      .trim()
      .toLowerCase();
    return lower.includes("shared") || lower.includes("group living");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.count("Add house submit triggered");

    if (loading) return;

    const requiredFields = [
      ["propertyName", "Property Name"],
      ["houseNumber", "Property Number"],
      ["doorNumber", "Door Number"],
      ["roomType", "Room Type"],
      ["suitableFor", "Suitable For"],
    ];

    for (const [name, label] of requiredFields) {
      if (!String(form[name] ?? "").trim()) {
        alert(`Please enter or select ${label}.`);
        return;
      }
    }

    if (isSharedGroupLiving(form.suitableFor)) {
      const cap = Math.floor(Number(form.capacity));
      if (!Number.isFinite(cap) || cap < 1) {
        alert("Please enter a valid Number of Occupants / Capacity (at least 1).");
        return;
      }
    }

    if (!isSignedIn) {
      alert("Please log in before adding a house.");
      return;
    }

    try {
      setLoading(true);

      console.log("FINAL FORM:", form);

      const token = await getToken();

      if (!token) {
        alert("Your login session has expired. Please log in again.");
        return;
      }

      console.log("Clerk signed in:", isSignedIn);
      console.log("Clerk token received:", Boolean(token));

      // Axios response handling
      const authResponse = await api.get("/api/auth-test", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Auth test status:", authResponse.status);
      console.log("Auth test response:", authResponse.data);

      console.log("FORM VALUES BEING SENT:", {
        propertyName: form.propertyName,
        houseNumber: form.houseNumber,
        doorNumber: form.doorNumber,
        roomType: form.roomType,
        suitableFor: form.suitableFor,
      });

      const payload = {
        ...form,
        capacity: isSharedGroupLiving(form.suitableFor)
          ? Math.floor(Number(form.capacity))
          : 1,
      };

      const houseResponse = isEditing
        ? await api.put(`/api/house/update/${houseToEdit._id}`, payload, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })
        : await api.post("/api/house/add", payload, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

      console.log("House save response:", houseResponse.data);

      alert(
        isEditing ? "House updated successfully" : "House added successfully",
      );
      if (onSaved) {
        onSaved(houseResponse.data?.data);
      }
      if (onClose) {
        onClose();
      } else {
        navigate("/house-list-table");
      }
    } catch (error) {
      console.error("Error adding house:", error);
      console.error("HTTP status:", error.response?.status);
      console.error("Server response:", error.response?.data);
      console.error("Error message:", error.message);

      const responseData = error.response?.data;
      const missingFields = responseData?.missingFields;

      if (missingFields?.length) {
        alert(`Missing required fields: ${missingFields.join(", ")}`);
      } else if (error.response?.status === 401) {
        alert("Your session is invalid or expired. Please log in again.");
      } else if (error.response?.status === 403) {
        alert("You do not have permission to add this house.");
      } else {
        alert(responseData?.message || error.message || "Error adding house");
      }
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
      label: "Property Number",
      name: "houseNumber",
      placeholder: "Enter Property Number",
      required: true,
    },
    {
      label: "Door Number",
      name: "doorNumber",
      placeholder: "Enter Door Number",
      required: true,
    },
    {
      label: "Area",
      name: "city",
      placeholder: "Enter Area",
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

  const optionalFields = [
    {
      label: "Street / Address",
      name: "address",
      placeholder: "Enter Street / Address",
    },
    {
      label: "Landmark",
      name: "landmark",
      placeholder: "Enter Landmark",
    },

    {
      label: "District",
      name: "district",
      placeholder: "Select District",
      options: tamilNaduDistricts,
    },
    {
      label: "State",
      name: "state",
      placeholder: "Enter State",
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
      label: "Rent Amount",
      name: "rentAmount",
      placeholder: "Enter Rent Amount",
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
        onClick={handleClose}
      />

      {/* Main modal */}
      <div className="relative z-10 flex h-[96vh] w-[98%] max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl sm:h-[92vh] sm:w-[96%]">
        {/* Header */}
        <div className="flex shrink-0 items-center gap-4 border-b border-gray-300 px-6 py-5">
          <button
            type="button"
            onClick={handleClose}
            className="flex items-center gap-2 rounded-xl border border-gray-900 px-4 py-2 hover:bg-gray-100"
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <h2 className="flex items-center gap-2 text-lg font-semibold text-black">
            <Home size={21} className="text-orange-500" />
            {isEditing ? "Edit Property Details" : "Add Property Details"}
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
                  {field.required && (
                    <span className="ml-1 text-red-500">*</span>
                  )}
                </label>

                {field.options ? (
                  <select
                    id={field.name}
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange}
                    required={field.required}
                    className={inputClass}
                  >
                    <option value="">{field.placeholder}</option>
                    {field.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={field.name}
                    name={field.name}
                    type="text"
                    value={form[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    required={field.required}
                    className={inputClass}
                  />
                )}
              </div>
            ))}

            {isSharedGroupLiving(form.suitableFor) && (
              <div className="min-w-0">
                <label htmlFor="capacity" className="text-base text-gray-600">
                  Number of Occupants / Capacity
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <input
                  id="capacity"
                  name="capacity"
                  type="number"
                  min="1"
                  step="1"
                  value={form.capacity}
                  onChange={handleChange}
                  placeholder="Enter max occupants (e.g. 4)"
                  required
                  className={inputClass}
                />
              </div>
            )}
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

                      {field.options ? (
                        <select
                          id={field.name}
                          name={field.name}
                          value={form[field.name]}
                          onChange={handleChange}
                          className={inputClass}
                        >
                          <option value="">{field.placeholder}</option>
                          {field.options.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={field.name}
                          name={field.name}
                          type="text"
                          value={form[field.name]}
                          onChange={handleChange}
                          placeholder={field.placeholder}
                          className={inputClass}
                        />
                      )}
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
                          checked={Boolean(form.amenities[name])}
                          onChange={(_, checked) =>
                            handleCheckbox(name, checked)
                          }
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
            {loading
              ? isEditing
                ? "Updating House..."
                : "Saving House..."
              : isEditing
                ? "Update House"
                : "Save House"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddHouseDetails;

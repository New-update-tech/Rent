import React, { useState } from "react";
import Breadcrumb from "../../../components/common/Breadcrumb";
import PageHeader from "../../../components/common/PageHeader";
import { indianStates } from "../../../constants/indianStates";
import { locationData } from "../../../constants/locationData";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const AddProperty = () => {
  const [formData, setFormData] = useState({
    // Basic Information
    propertyName: "",
    propertyCode: "",
    propertyType: "",
    status: "Active",

    // Address Information
    address: "",
    landmark: "",
    city: "",
    district: "",
    state: "",
    pincode: "",

    // Building Information
    totalFloors: "",
    totalUnits: "",
    totalArea: "",
    yearBuilt: "",

    amenities: {
      lift: false,
      parking: false,
      cctv: false,
      security: false,
      powerBackup: false,
      fireSafety: false,
      internet: false,
      cafeteria: false,
      elevator: false,
      wheelchairAccess: false,
    },

    // Financial Details
    monthlyMaintenance: "",
    propertyTax: "",
    insuranceAmount: "",
    securityDeposit: "",
    electricityChargeType: "Meter Based",
    waterChargeType: "Included",

    // Owner Details
    ownerName: "",
    ownerPhone: "",
    ownerEmail: "",

    // Property Manager Details
    managerName: "",
    managerPhone: "",
    managerEmail: "",

    // Additional Information
    description: "",
    officeHours: "",
    smokingPolicy: "Not Allowed",
    petPolicy: "Not Allowed",
    notes: "",

    // Images
    coverImage: null,
    galleryImages: [],

    // Documents
    ownershipDocument: null,
    floorPlan: null,
    approvalDocument: null,
  });

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = new FormData();

      // =========================
      // Add all text fields
      // =========================
      Object.keys(formData).forEach((key) => {
        if (
          key !== "galleryImages" &&
          key !== "coverImage" &&
          key !== "ownershipDocument" &&
          key !== "floorPlan" &&
          key !== "approvalDocument" &&
          key !== "amenities"
        ) {
          data.append(key, formData[key]);
        }
      });

      // =========================
      // Amenities
      // =========================
      data.append("amenities", JSON.stringify(formData.amenities));

      // =========================
      // Cover Image
      // =========================
      if (formData.coverImage) {
        data.append("coverImage", formData.coverImage);
      }

      // =========================
      // Gallery Images
      // =========================
      formData.galleryImages.forEach((image) => {
        data.append("galleryImages", image);
      });

      // =========================
      // Documents
      // =========================
      if (formData.ownershipDocument) {
        data.append("ownershipDocument", formData.ownershipDocument);
      }

      if (formData.floorPlan) {
        data.append("floorPlan", formData.floorPlan);
      }

      if (formData.approvalDocument) {
        data.append("approvalDocument", formData.approvalDocument);
      }

      // =========================
      // API
      // =========================
      const res = await axios.post(
        "https://rentapp-api-vxdq.onrender.com/api/commercial-property/add",
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      if (res.data.success) {
        toast.success("🏢 Property Added Successfully!");

        navigate("/commercial-property");
      }
    } catch (error) {
      console.error(error);

      toast.error(error.response?.data?.message || "Failed to add property");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "state") {
      setFormData((prev) => ({
        ...prev,
        state: value,
        district: "",
        city: "",
      }));
      return;
    }

    if (name === "district") {
      setFormData((prev) => ({
        ...prev,
        district: value,
        city: "",
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAmenityChange = (e) => {
    const { name, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      amenities: {
        ...prev.amenities,
        [name]: checked,
      },
    }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;

    if (name === "galleryImages") {
      setFormData((prev) => ({
        ...prev,
        galleryImages: [...files],
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: files[0],
      }));
    }
  };
  const normalizedState = formData.state.trim();

  const districts = normalizedState
    ? Object.keys(locationData[normalizedState] || {})
    : [];

  const cities =
    normalizedState && formData.district
      ? locationData[normalizedState]?.[formData.district] || []
      : [];

  const currentYear = new Date().getFullYear();

  const buildingAge = formData.yearBuilt
    ? currentYear - Number(formData.yearBuilt)
    : "";

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <Breadcrumb
        items={[
          {
            label: "Commercial",
            path: "/dashboard",
          },
          {
            label: "Property",
            path: "/commercial-property",
          },
          {
            label: "Add Property",
          },
        ]}
      />
      <div className="bg-white rounded-xl shadow-lg p-8">
        <PageHeader
          title="Add Commercial Property"
          subtitle="Enter the details of your commercial property."
          breadcrumbItems={[
            {
              label: "Commercial",
              path: "/dashboard",
            },
            {
              label: "Property",
              path: "/commercial-property",
            },
            {
              label: "Add Property",
            },
          ]}
        />

        <hr className="my-6" />

        <form onSubmit={handleSubmit}>
          {/* Basic Information */}

          <div className="mb-8">
            <h2 className="text-xl font-semibold text-orange-600 mb-4">
              🏢 Basic Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Property Name */}
              <div>
                <label className="block mb-2 font-medium">Property Name</label>

                <input
                  type="text"
                  name="propertyName"
                  value={formData.propertyName}
                  onChange={handleChange}
                  placeholder="Skyline Tower"
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* Property Code */}
              <div>
                <label className="block mb-2 font-medium">Property Code</label>

                <input
                  type="text"
                  name="propertyCode"
                  value={formData.propertyCode}
                  onChange={handleChange}
                  placeholder="BLR-001"
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* Property Type */}
              <div>
                <label className="block mb-2 font-medium">Property Type</label>

                <select
                  name="propertyType"
                  value={formData.propertyType}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="">Select Property Type</option>
                  <option value="Office Building">Office Building</option>
                  <option value="Retail Shop">Retail Shop</option>
                  <option value="Shopping Mall">Shopping Mall</option>
                  <option value="Medical Center">Medical Center</option>
                  <option value="Hotel">Hotel</option>
                  <option value="Warehouse">Warehouse</option>
                  <option value="Industrial Building">
                    Industrial Building
                  </option>
                  <option value="Garage">Garage</option>
                  <option value="Farmland">Farmland</option>
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block mb-2 font-medium">Status</label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="Active">🟢 Active</option>
                  <option value="Inactive">🔴 Inactive</option>
                </select>
              </div>
            </div>
          </div>

          {/* ================= Address Information ================= */}

          <div className="mb-8">
            <h2 className="text-xl font-semibold text-orange-600 mb-4">
              📍 Address Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Address */}
              <div className="md:col-span-2">
                <label className="block mb-2 font-medium">Address</label>

                <textarea
                  name="address"
                  rows="3"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter complete address"
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* Landmark */}
              <div>
                <label className="block mb-2 font-medium">Landmark</label>

                <input
                  type="text"
                  name="landmark"
                  value={formData.landmark}
                  onChange={handleChange}
                  placeholder="Near Bus Stand"
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* State */}
              <div>
                <label className="block mb-2 font-medium">State</label>

                <select
                  name="state"
                  value={formData.state}
                  onChange={(e) => {
                    console.log("State changed:", e.target.value);

                    setFormData((prev) => ({
                      ...prev,
                      state: e.target.value,
                      district: "",
                      city: "",
                    }));
                  }}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="">Select State</option>

                  {indianStates.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </div>

              {/* District */}
              <div>
                <label className="block mb-2 font-medium">District</label>

                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="">Select District</option>

                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>

              {/* City */}
              <div>
                <label className="block mb-2 font-medium">City</label>

                <select
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="">Select City</option>

                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              {/* Pincode */}
              <div>
                <label className="block mb-2 font-medium">Pincode</label>

                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="600001"
                  maxLength="6"
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* ================= Building Information ================= */}

          <div className="mb-8">
            <h2 className="text-xl font-semibold text-orange-600 mb-4">
              🏗️ Building Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Total Floors */}
              <div>
                <label className="block mb-2 font-medium">Total Floors</label>

                <input
                  type="number"
                  name="totalFloors"
                  min="0"
                  value={formData.totalFloors}
                  onChange={handleChange}
                  placeholder="e.g. 12"
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* Total Units */}
              <div>
                <label className="block mb-2 font-medium">Total Units</label>

                <input
                  type="number"
                  name="totalUnits"
                  min="0"
                  value={formData.totalUnits}
                  onChange={handleChange}
                  placeholder="e.g. 96"
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* Total Area */}
              <div>
                <label className="block mb-2 font-medium">
                  Total Area (sq.ft)
                </label>

                <input
                  type="number"
                  name="totalArea"
                  min="0"
                  value={formData.totalArea}
                  onChange={handleChange}
                  placeholder="e.g. 25000"
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* Year Built */}
              <div>
                <label className="block mb-2 font-medium">Year Built</label>

                <input
                  type="number"
                  name="yearBuilt"
                  min="1900"
                  max={new Date().getFullYear()}
                  value={formData.yearBuilt}
                  onChange={handleChange}
                  placeholder="e.g. 2020"
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* ================= Amenities ================= */}

          <div className="mb-8">
            <h2 className="text-xl font-semibold text-orange-600 mb-4">
              ⭐ Amenities & Facilities
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { key: "lift", label: "🛗 Lift" },
                { key: "parking", label: "🚗 Parking" },
                { key: "cctv", label: "📹 CCTV" },
                { key: "security", label: "🛡 Security" },
                { key: "powerBackup", label: "⚡ Power Backup" },
                { key: "fireSafety", label: "🔥 Fire Safety" },
                { key: "internet", label: "🌐 Internet" },
                { key: "cafeteria", label: "🍽 Cafeteria" },
                { key: "elevator", label: "🛗 Elevator" },
                { key: "wheelchairAccess", label: "♿ Wheelchair Access" },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center gap-2 bg-gray-50 border rounded-lg p-3 hover:bg-orange-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    name={item.key}
                    checked={formData.amenities[item.key]}
                    onChange={handleAmenityChange}
                    className="w-4 h-4"
                  />

                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* ================= Financial Details ================= */}

          <div className="mb-8">
            <h2 className="text-xl font-semibold text-orange-600 mb-4">
              💰 Financial Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Monthly Maintenance */}
              <div>
                <label className="block mb-2 font-medium">
                  Monthly Maintenance (₹)
                </label>

                <input
                  type="number"
                  name="monthlyMaintenance"
                  value={formData.monthlyMaintenance}
                  onChange={handleChange}
                  placeholder="5000"
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* Property Tax */}
              <div>
                <label className="block mb-2 font-medium">
                  Property Tax (₹ / Year)
                </label>

                <input
                  type="number"
                  name="propertyTax"
                  value={formData.propertyTax}
                  onChange={handleChange}
                  placeholder="25000"
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* Insurance */}
              <div>
                <label className="block mb-2 font-medium">
                  Insurance Amount (₹)
                </label>

                <input
                  type="number"
                  name="insuranceAmount"
                  value={formData.insuranceAmount}
                  onChange={handleChange}
                  placeholder="100000"
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* Security Deposit */}
              <div>
                <label className="block mb-2 font-medium">
                  Default Security Deposit (₹)
                </label>

                <input
                  type="number"
                  name="securityDeposit"
                  value={formData.securityDeposit}
                  onChange={handleChange}
                  placeholder="50000"
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* Electricity Charges */}
              <div>
                <label className="block mb-2 font-medium">
                  Electricity Charges
                </label>

                <select
                  name="electricityChargeType"
                  value={formData.electricityChargeType}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="Meter Based">Meter Based</option>
                  <option value="Included">Included in Rent</option>
                  <option value="Fixed">Fixed Monthly</option>
                </select>
              </div>

              {/* Water Charges */}
              <div>
                <label className="block mb-2 font-medium">Water Charges</label>

                <select
                  name="waterChargeType"
                  value={formData.waterChargeType}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="Included">Included in Rent</option>
                  <option value="Meter Based">Meter Based</option>
                  <option value="Fixed">Fixed Monthly</option>
                </select>
              </div>
            </div>
          </div>

          {/* ================= Owner & Manager Details ================= */}

          <div className="mb-8">
            <h2 className="text-xl font-semibold text-orange-600 mb-4">
              👤 Owner & Manager Details
            </h2>

            {/* Owner Details */}
            <div className="bg-gray-50 rounded-lg p-5 mb-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">
                👤 Owner Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block mb-2 font-medium">Owner Name</label>

                  <input
                    type="text"
                    name="ownerName"
                    value={formData.ownerName}
                    onChange={handleChange}
                    placeholder="Enter owner name"
                    className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Phone Number</label>

                  <input
                    type="tel"
                    name="ownerPhone"
                    value={formData.ownerPhone}
                    onChange={handleChange}
                    placeholder="9876543210"
                    maxLength={10}
                    className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="ownerEmail"
                    value={formData.ownerEmail}
                    onChange={handleChange}
                    placeholder="owner@example.com"
                    className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Manager Details */}
            <div className="bg-gray-50 rounded-lg p-5">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">
                👨‍💼 Property Manager Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block mb-2 font-medium">Manager Name</label>

                  <input
                    type="text"
                    name="managerName"
                    value={formData.managerName}
                    onChange={handleChange}
                    placeholder="Enter manager name"
                    className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Phone Number</label>

                  <input
                    type="tel"
                    name="managerPhone"
                    value={formData.managerPhone}
                    onChange={handleChange}
                    placeholder="9876543210"
                    maxLength={10}
                    className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="managerEmail"
                    value={formData.managerEmail}
                    onChange={handleChange}
                    placeholder="manager@example.com"
                    className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ================= Additional Information ================= */}

          <div className="mb-8">
            <h2 className="text-xl font-semibold text-orange-600 mb-4">
              📝 Additional Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Property Description */}
              <div className="md:col-span-2">
                <label className="block mb-2 font-medium">
                  Property Description
                </label>

                <textarea
                  name="description"
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the property, nearby facilities, accessibility, etc."
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* Office Hours */}
              <div>
                <label className="block mb-2 font-medium">Office Hours</label>

                <input
                  type="text"
                  name="officeHours"
                  value={formData.officeHours}
                  onChange={handleChange}
                  placeholder="9:00 AM - 6:00 PM"
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* Smoking Policy */}
              <div>
                <label className="block mb-2 font-medium">Smoking Policy</label>

                <select
                  name="smokingPolicy"
                  value={formData.smokingPolicy}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="Not Allowed">🚭 Not Allowed</option>
                  <option value="Allowed">🚬 Allowed</option>
                  <option value="Designated Areas Only">
                    🚬 Designated Areas Only
                  </option>
                </select>
              </div>

              {/* Pet Policy */}
              <div>
                <label className="block mb-2 font-medium">Pet Policy</label>

                <select
                  name="petPolicy"
                  value={formData.petPolicy}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="Not Allowed">❌ Not Allowed</option>
                  <option value="Allowed">✅ Allowed</option>
                  <option value="Permission Required">
                    📋 Permission Required
                  </option>
                </select>
              </div>

              {/* Internal Notes */}
              <div className="md:col-span-2">
                <label className="block mb-2 font-medium">Internal Notes</label>

                <textarea
                  name="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Only visible to property managers..."
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* ================= Property Images ================= */}

          <div className="mb-8">
            <h2 className="text-xl font-semibold text-orange-600 mb-4">
              🖼️ Property Images
            </h2>

            <div className="grid md:grid-cols-2 gap-5">
              {/* Cover Image */}

              <div>
                <label className="block mb-2 font-medium">Cover Image</label>

                <input
                  type="file"
                  name="coverImage"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full border rounded-lg p-3"
                />
              </div>

              {/* Gallery */}

              <div>
                <label className="block mb-2 font-medium">Gallery Images</label>

                <input
                  type="file"
                  name="galleryImages"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="w-full border rounded-lg p-3"
                />
              </div>
            </div>
          </div>

          {/* ================= Documents ================= */}

          <div className="mb-8">
            <h2 className="text-xl font-semibold text-orange-600 mb-4">
              📄 Property Documents
            </h2>

            <div className="grid md:grid-cols-3 gap-5">
              <div>
                <label className="block mb-2 font-medium">
                  Ownership Document
                </label>

                <input
                  type="file"
                  name="ownershipDocument"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="w-full border rounded-lg p-3"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">Floor Plan</label>

                <input
                  type="file"
                  name="floorPlan"
                  accept=".pdf,.jpg,.png"
                  onChange={handleFileChange}
                  className="w-full border rounded-lg p-3"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Approval Document
                </label>

                <input
                  type="file"
                  name="approvalDocument"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="w-full border rounded-lg p-3"
                />
              </div>
            </div>
          </div>

          {buildingAge !== "" && (
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-blue-700 font-medium">
                🏢 Building Age: {buildingAge} year
                {buildingAge !== 1 ? "s" : ""}
              </p>
            </div>
          )}

          <div className="flex justify-end gap-4 mt-10">
            <button
              type="button"
              className="px-6 py-3 rounded-lg border border-gray-300 hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="reset"
              className="px-6 py-3 rounded-lg bg-gray-500 text-white hover:bg-gray-600"
            >
              Reset
            </button>

            <button
              type="submit"
              className="px-6 py-3 rounded-lg bg-orange-500 text-white hover:bg-orange-600"
            >
              💾 Save Property
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProperty;

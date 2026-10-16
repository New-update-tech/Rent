import React, { useEffect, useRef, useState } from "react";

import { ArrowLeft } from "lucide-react";

import { ArrowLeft, Upload } from "lucide-react";


import UploadFile from "./UploadFile";
import { FaCamera } from "react-icons/fa";
import Button from "../common/Button";

import toast from "react-hot-toast";
import useApi from "../../hook/useApi";

const AddTenant = ({ onClose, onTenantAdded }) => {
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const api = useApi();
  const [saving, setSaving] = useState(false);
  const submittingRef = useRef(false);


import axios from "axios";
import { useBusiness } from "../../context/BusinessContext";
import { useAuth } from "@clerk/clerk-react";

const AddTenant = ({ onClose, text }) => {
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const { getToken, isLoaded, isSignedIn } = useAuth();
>>>>>>> origin/main
  const [form, setForm] = useState({
    tenantName: "",
    phone: "",
    relativeNumber: "",
    houseNumber: "",
    doorNumber: "",
    address: "",
    city: "",
    state: "",
    religion: "",
    workingLocation: "",
    monthlyRent: "",
    joinDate: "",
    nationality: "",
    maritalStatus: "",
  });

  const [aadharFile, setAadharFile] = useState(null);
  const [panFile, setPanFile] = useState(null);
  const [rationFile, setRationFile] = useState(null);
  const [idFile, setIdFile] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => (document.body.style.overflow = "auto");
  }, []);
  
  const handleSubmit = async (event) => {
    event?.preventDefault();

    // Prevent duplicate submissions
    if (submittingRef.current) return;


    const requiredFields = [
      ["tenantName", "Tenant Name"],
      ["doorNumber", "Door Number"],
      ["address", "Street"],
      ["city", "City"],
      ["state", "State"],
    ];

    for (const [name, label] of requiredFields) {
      if (!form[name]?.trim()) {
        alert(`${label} is required.`);
        return;
      }
    }

<<<<<<< HEAD
    // Prevent duplicate submissions
    if (submittingRef.current) return;

    submittingRef.current = true;
    setSaving(true);
=======
    submittingRef.current = true;
    setLoading(true);
>>>>>>> origin/main

    try {
      const formData = new FormData();

<<<<<<< HEAD
      Object.keys(form).forEach((key) => {
        formData.append(key, form[key] ?? "");
=======
      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value ?? "");
>>>>>>> origin/main
      });

      if (aadharFile) formData.append("aadharFile", aadharFile);
      if (panFile) formData.append("panFile", panFile);
      if (rationFile) formData.append("rationFile", rationFile);
      if (idFile) formData.append("idFile", idFile);
      if (photoFile) formData.append("photoFile", photoFile);

<<<<<<< HEAD
      const res = await api.post("/api/tenant/add", formData);
      // Refresh the tenant cards
      if (onTenantAdded) {
        await onTenantAdded();
      }
      toast.success("Tenant added successfully!");
      onClose();
    } catch (error) {
      console.error(error.response?.data || error);
      toast.error(error.response?.data?.message || "Unable to add tenant.");
    } finally {
      submittingRef.current = false;
      setSaving(false);
=======
      const res = await axios.post(
        "http://localhost:5000/api/tenant/add",
        formData,
      );

      if (res.data.success) {
        alert("Tenant added successfully!");

        setForm({
          tenantName: "",
          phone: "",
          relativeNumber: "",
          houseNumber: "",
          doorNumber: "",
          address: "",
          city: "",
          state: "",
          religion: "",
          workingLocation: "",
          monthlyRent: "",
          joinDate: "",
          nationality: "",
          maritalStatus: "",
        });

        setAadharFile(null);
        setPanFile(null);
        setRationFile(null);
        setIdFile(null);
        setPhotoFile(null);

        setShowMoreDetails(false);

        onClose?.();
      }
    } catch (error) {
      console.error("Add tenant failed:", error.response?.data || error);
      alert(error.response?.data?.message || "Unable to add tenant.");
    } finally {
      submittingRef.current = false;
      setLoading(false);
>>>>>>> origin/main
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 🔥 Overlay */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* 🔥 Main Container */}
      <div className="relative bg-white w-[95%] max-w-5xl h-[90vh] rounded-2xl shadow-xl z-10 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-4 px-6 py-4 border-b">
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-3 py-1 border rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft size={15} />
            Back
          </button>

          <h2 className="text-base font-medium">🏠 Add New Tenant</h2>
        </div>

        {/* Scrollable Form */}
        <div className="flex-1 overflow-y-auto overflow-x-visible p-6 scroll-smooth">
          {/* Main Tenant Details - Always Visible */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { label: "Tenant Name", name: "tenantName" },
              { label: "Door Number", name: "doorNumber" },
              { label: "Street", name: "address" },
              { label: "City", name: "city" },
              { label: "State", name: "state" },
            ].map((field) => (
              <div key={field.name}>
                <label className="text-sm text-gray-600">
<<<<<<< HEAD
                  {field.label} <span className="text-red-500">*</span>
=======
                  {field.label}
                  {field.required && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
>>>>>>> origin/main
                </label>

                <input
                  type="text"
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
<<<<<<< HEAD
                  required
=======
                  required={field.required || false}
>>>>>>> origin/main
                  className="w-full border rounded-lg p-3 mt-1"
                  placeholder={`Enter ${field.label}`}
                />
              </div>
            ))}
          </div>

          {/* Expandable More Details */}
          <div className="mt-6 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={() => setShowMoreDetails((prev) => !prev)}
              aria-expanded={showMoreDetails}
              className="flex w-full items-center justify-between rounded-lg
               bg-gray-50 px-4 py-3 text-left font-semibold
               text-gray-800 hover:bg-gray-100"
            >
              <span>More Details (Optional)</span>
              <span className="text-xl">{showMoreDetails ? "−" : "+"}</span>
            </button>

            {showMoreDetails && (
              <div className="mt-5">
<<<<<<< HEAD
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { label: "Phone Number", name: "phone" },
                    { label: "Relative Number", name: "relativeNumber" },
                    { label: "House Number", name: "houseNumber" },
                    { label: "Religion", name: "religion" },
                    { label: "Working Location", name: "workingLocation" },
                    {
                      label: "Monthly Rent",
                      name: "monthlyRent",
                      type: "number",
                    },
                    { label: "Join Date", name: "joinDate", type: "date" },
                  ].map((field) => (
                    <div key={field.name}>
                      <label className="text-sm text-gray-600">
                        {field.label}
                      </label>

                      <input
                        type={field.type || "text"}
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        className="w-full border rounded-lg p-3 mt-1"
                        placeholder={
                          field.type === "date"
                            ? undefined
                            : `Enter ${field.label}`
                        }
                      />
                    </div>
                  ))}

                  {/* Nationality */}
                  <div>
                    <label className="text-sm text-gray-600">Nationality</label>

                    <select
                      name="nationality"
                      value={form.nationality}
                      onChange={handleChange}
                      className="w-full border rounded-lg p-3 mt-1"
                    >
                      <option value="">Choose here</option>
                      <option value="Indian">Indian</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Marital Status */}
                  <div>
                    <label className="text-sm text-gray-600">
                      Marital Status
                    </label>

                    <select
                      name="maritalStatus"
                      value={form.maritalStatus}
                      onChange={handleChange}
                      className="w-full border rounded-lg p-3 mt-1"
                    >
                      <option value="">Choose here</option>
                      <option value="Single">Single</option>
                      <option value="Married">Married</option>
                    </select>
                  </div>
                </div>

                {/* {Aadhar upload} */}
                <div className="right-3.5 top-3.5 mb-4 mt-7">
                  <h3 className="text-md font-semibold mb-2">
                    Verify Identity
                  </h3>
                  <p className="text-sm text-gray-500 mb-4">
                    Upload document for verification
                  </p>
                  <p className="text-sm text-gray-500 mb-4 mt-1">
                    Upload Aadhar{" "}
                    <span className="text-red-600">(Required)</span>
                  </p>
                </div>
                <div className="mt-8 flex justify-center flex-col items-center gap-4">
                  <div className="w-full md:w-[80%]">
                    {/* ID Proof uploads*/}

                    <UploadFile id="aadhar" onChange={setAadharFile} />
                  </div>
                  <p>Or</p>
                  <button
                    type="button"
                    className="flex items-center gap-2 px-6 py-2 active:scale-95 transition bg-gray-500/15 border border-blue-500 rounded text-blue-500 text-sm font-medium"
                  >
                    <FaCamera />
                    Take photo
                  </button>
                </div>
                <div className="mt-5">
                  <Button text="Verify Aadhar" />
                </div>

                {/* {Pan upload} */}
                <div className="right-3.5 top-3.5 mb-4 mt-8">
                  <p className="text-sm text-gray-500 mb-4 mt-1">
                    Upload PAN <span className="text-red-600">(Required)</span>
                  </p>
                </div>
                <div className="mt-8 flex justify-center flex-col items-center gap-4">
                  <div className="w-full md:w-[80%]">
                    {/* ID Proof uploads*/}

                    <UploadFile id="pan" onChange={setPanFile} />
                  </div>
                  <p>Or</p>
                  <button
                    type="button"
                    className="flex items-center gap-2 px-6 py-2 active:scale-95 transition bg-gray-500/15 border border-blue-500 rounded text-blue-500 text-sm font-medium"
                  >
                    <FaCamera />
                    Take photo
                  </button>
                </div>

                {/* {Rationcard upload} */}
                <div className="right-3.5 top-3.5 mb-4 mt-8">
                  <p className="text-sm text-gray-500 mb-4 mt-1">
                    Upload Ration Card
                  </p>
                </div>
                <div className="mt-8 flex justify-center flex-col items-center gap-4">
                  <div className="w-full md:w-[80%]">
                    {/* ID Proof uploads*/}

                    <UploadFile id="ration" onChange={setRationFile} />
                  </div>
                  <p>Or</p>
                  <button
                    type="button"
                    className="flex items-center gap-2 px-6 py-2 active:scale-95 transition bg-gray-500/15 border border-blue-500 rounded text-blue-500 text-sm font-medium"
                  >
                    <FaCamera />
                    Take photo
                  </button>
                </div>

                {/* {Idcard upload} */}
                <div className="right-3.5 top-3.5 mb-4 mt-8">
                  <p className="text-sm text-gray-500 mb-4 mt-1">
                    Upload ID Card
                  </p>
                </div>
                <div className="mt-8 flex justify-center flex-col items-center gap-4">
                  <div className="w-full md:w-[80%]">
                    {/* ID Proof uploads*/}

                    <UploadFile id="id" onChange={setIdFile} />
                  </div>
                  <p>Or</p>
                  <button
                    type="button"
                    className="flex items-center gap-2 px-6 py-2 active:scale-95 transition bg-gray-500/15 border border-blue-500 rounded text-blue-500 text-sm font-medium"
                  >
                    <FaCamera />
                    Take photo
                  </button>
                </div>

                {/* {Photo upload} */}
                <div className="right-3.5 top-3.5 mb-4 mt-8">
                  <p className="text-sm text-gray-500 mb-4 mt-1">
                    Upload Photo
                  </p>
                </div>
                <div className="mt-8 flex justify-center flex-col items-center gap-4">
                  <div className="w-full md:w-[80%]">
                    {/* ID Proof uploads*/}

                    <UploadFile id="photo" onChange={setPhotoFile} />
                  </div>
                  <p>Or</p>
                  <button
                    type="button"
                    className="flex items-center gap-2 px-6 py-2 active:scale-95 transition bg-gray-500/15 border border-blue-500 rounded text-blue-500 text-sm font-medium"
                  >
                    <FaCamera />
                    Take photo
                  </button>
=======
                {/* Main Tenant Details - Always Visible */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { label: "Tenant Name", name: "tenantName" },
                    { label: "Door Number", name: "doorNumber" },
                    { label: "Street", name: "address" },
                    { label: "City", name: "city" },
                    { label: "State", name: "state" },
                  ].map((field) => (
                    <div key={field.name}>
                      <label className="text-sm text-gray-600">
                        {field.label} <span className="text-red-500">*</span>
                      </label>

                      <input
                        type="text"
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-3 mt-1"
                        placeholder={`Enter ${field.label}`}
                      />
                    </div>
                  ))}
                </div>

                {/* Expandable More Details */}
                <div className="mt-6 border-t border-gray-200 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowMoreDetails((prev) => !prev)}
                    aria-expanded={showMoreDetails}
                    className="flex w-full items-center justify-between rounded-lg
               bg-gray-50 px-4 py-3 text-left font-semibold
               text-gray-800 hover:bg-gray-100"
                  >
                    <span>More Details (Optional)</span>
                    <span className="text-xl">
                      {showMoreDetails ? "−" : "+"}
                    </span>
                  </button>

                  {showMoreDetails && (
                    <div className="mt-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[
                          { label: "Phone Number", name: "phone" },
                          { label: "Relative Number", name: "relativeNumber" },
                          { label: "House Number", name: "houseNumber" },
                          { label: "Religion", name: "religion" },
                          {
                            label: "Working Location",
                            name: "workingLocation",
                          },
                          {
                            label: "Monthly Rent",
                            name: "monthlyRent",
                            type: "number",
                          },
                          {
                            label: "Join Date",
                            name: "joinDate",
                            type: "date",
                          },
                        ].map((field) => (
                          <div key={field.name}>
                            <label className="text-sm text-gray-600">
                              {field.label}
                            </label>

                            <input
                              type={field.type || "text"}
                              name={field.name}
                              value={form[field.name]}
                              onChange={handleChange}
                              className="w-full border rounded-lg p-3 mt-1"
                              placeholder={
                                field.type === "date"
                                  ? undefined
                                  : `Enter ${field.label}`
                              }
                            />
                          </div>
                        ))}

                        {/* Nationality */}
                        <div>
                          <label className="text-sm text-gray-600">
                            Nationality
                          </label>

                          <select
                            name="nationality"
                            value={form.nationality}
                            onChange={handleChange}
                            className="w-full border rounded-lg p-3 mt-1"
                          >
                            <option value="">Choose here</option>
                            <option value="Indian">Indian</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        {/* Marital Status */}
                        <div>
                          <label className="text-sm text-gray-600">
                            Marital Status
                          </label>

                          <select
                            name="maritalStatus"
                            value={form.maritalStatus}
                            onChange={handleChange}
                            className="w-full border rounded-lg p-3 mt-1"
                          >
                            <option value="">Choose here</option>
                            <option value="Single">Single</option>
                            <option value="Married">Married</option>
                          </select>
                        </div>
                      </div>

                      {/* {Aadhar upload} */}
                      <div className="right-3.5 top-3.5 mb-4 mt-7">
                        <h3 className="text-md font-semibold mb-2">
                          Verify Identity
                        </h3>
                        <p className="text-sm text-gray-500 mb-4">
                          Upload document for verification
                        </p>
                        <p className="text-sm text-gray-500 mb-4 mt-1">
                          Upload Aadhar{" "}
                          <span className="text-red-600">(Required)</span>
                        </p>
                      </div>
                      <div className="mt-8 flex justify-center flex-col items-center gap-4">
                        <div className="w-full md:w-[80%]">
                          {/* ID Proof uploads*/}

                          <UploadFile id="aadhar" onChange={setAadharFile} />
                        </div>
                        <p>Or</p>
                        <button
                          type="button"
                          className="flex items-center gap-2 px-6 py-2 active:scale-95 transition bg-gray-500/15 border border-blue-500 rounded text-blue-500 text-sm font-medium"
                        >
                          <FaCamera />
                          Take photo
                        </button>
                      </div>
                      <div className="mt-5">
                        <Button text="Verify Aadhar" />
                      </div>

                      {/* {Pan upload} */}
                      <div className="right-3.5 top-3.5 mb-4 mt-8">
                        <p className="text-sm text-gray-500 mb-4 mt-1">
                          Upload PAN{" "}
                          <span className="text-red-600">(Required)</span>
                        </p>
                      </div>
                      <div className="mt-8 flex justify-center flex-col items-center gap-4">
                        <div className="w-full md:w-[80%]">
                          {/* ID Proof uploads*/}

                          <UploadFile id="pan" onChange={setPanFile} />
                        </div>
                        <p>Or</p>
                        <button
                          type="button"
                          className="flex items-center gap-2 px-6 py-2 active:scale-95 transition bg-gray-500/15 border border-blue-500 rounded text-blue-500 text-sm font-medium"
                        >
                          <FaCamera />
                          Take photo
                        </button>
                      </div>

                      {/* {Rationcard upload} */}
                      <div className="right-3.5 top-3.5 mb-4 mt-8">
                        <p className="text-sm text-gray-500 mb-4 mt-1">
                          Upload Ration Card
                        </p>
                      </div>
                      <div className="mt-8 flex justify-center flex-col items-center gap-4">
                        <div className="w-full md:w-[80%]">
                          {/* ID Proof uploads*/}

                          <UploadFile id="ration" onChange={setRationFile} />
                        </div>
                        <p>Or</p>
                        <button
                          type="button"
                          className="flex items-center gap-2 px-6 py-2 active:scale-95 transition bg-gray-500/15 border border-blue-500 rounded text-blue-500 text-sm font-medium"
                        >
                          <FaCamera />
                          Take photo
                        </button>
                      </div>

                      {/* {Idcard upload} */}
                      <div className="right-3.5 top-3.5 mb-4 mt-8">
                        <p className="text-sm text-gray-500 mb-4 mt-1">
                          Upload ID Card
                        </p>
                      </div>
                      <div className="mt-8 flex justify-center flex-col items-center gap-4">
                        <div className="w-full md:w-[80%]">
                          {/* ID Proof uploads*/}

                          <UploadFile id="id" onChange={setIdFile} />
                        </div>
                        <p>Or</p>
                        <button
                          type="button"
                          className="flex items-center gap-2 px-6 py-2 active:scale-95 transition bg-gray-500/15 border border-blue-500 rounded text-blue-500 text-sm font-medium"
                        >
                          <FaCamera />
                          Take photo
                        </button>
                      </div>

                      {/* {Photo upload} */}
                      <div className="right-3.5 top-3.5 mb-4 mt-8">
                        <p className="text-sm text-gray-500 mb-4 mt-1">
                          Upload Photo
                        </p>
                      </div>
                      <div className="mt-8 flex justify-center flex-col items-center gap-4">
                        <div className="w-full md:w-[80%]">
                          {/* ID Proof uploads*/}

                          <UploadFile id="photo" onChange={setPhotoFile} />
                        </div>
                        <p>Or</p>
                        <button
                          type="button"
                          className="flex items-center gap-2 px-6 py-2 active:scale-95 transition bg-gray-500/15 border border-blue-500 rounded text-blue-500 text-sm font-medium"
                        >
                          <FaCamera />
                          Take photo
                        </button>
                      </div>
                    </div>
                  )}
>>>>>>> origin/main
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
<<<<<<< HEAD
            onClick={handleSubmit}
            disabled={saving}
            className="w-full bg-blue-600 text-white py-3 rounded-lg my-3
    disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? "Saving Tenant..." : "Save Tenant"}
=======
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg my-3
    disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Saving Tenant..." : "Save Tenant"}
>>>>>>> origin/main
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddTenant;

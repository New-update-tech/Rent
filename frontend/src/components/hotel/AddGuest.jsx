import React from "react";
import { ArrowLeft, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import UploadFile from "../tenant-details/UploadFile";
import { FaCamera } from "react-icons/fa";
import Button from "../common/Button";
import axios from "axios";
import { useBusiness } from "../../context/BusinessContext";

const AddGuest = ({ onClose, text }) => {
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

  const handleSubmit = async () => {
    try {
      const formData = new FormData();

      Object.keys(form).forEach((key) => {
        formData.append(key, form[key]);
      });

      formData.append("aadharFile", aadharFile);
      formData.append("panFile", panFile);
      formData.append("rationFile", rationFile);
      formData.append("idFile", idFile);
      formData.append("photoFile", photoFile);
      console.log("Aadhar:", aadharFile);
      console.log("PAN:", panFile);
      console.log("Photo:", photoFile);

      console.log(form);

      const res = await axios.post(
        "http://localhost:5000/api/tenant/add",
        formData,
      );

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

      alert("Tenant Added Successfully");
      onClose();
    } catch (error) {
      console.log(error);
      alert("Error");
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

          <h2 className="text-base font-medium">
            {businessType === "Residential" && "🏠 Add New Tenant"}

            {businessType === "Commercial" && "🏢 Add Commercial Tenant"}

            {businessType === "Hotel" && "🏨 Add Hotel Guest"}
          </h2>
        </div>

        {/* Scrollable Form */}
        <div className="flex-1 overflow-y-auto overflow-x-visible p-6 scroll-smooth">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name */}
            {[
              { label: "Tenant name", name: "tenantName" },
              { label: "Phone Number", name: "phone" },
              { label: "Relative number", name: "relativeNumber" },
              { label: "House number", name: "houseNumber" },
              { label: "Door number", name: "doorNumber" },
              { label: "Address", name: "address" },
              { label: "City", name: "city" },
              { label: "State", name: "state" },
              { label: "Religion", name: "religion" },
              { label: "Working location", name: "workingLocation" },
              { label: "Monthly Rent", name: "monthlyRent" },
              { label: "Join Date", name: "joinDate" },
            ].map((field, index) => (
              <div key={index}>
                <label className="text-sm text-gray-600">{field.label}</label>
                <input
                  type={field.type || "text"}
                  name={field.name}
                  value={form[field.name] || ""}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3 mt-1"
                  placeholder={`Enter ${field.label}`}
                />
              </div>
            ))}

            {/* Nationality 2 */}
            <div>
              <label className="text-sm text-gray-600">Nationality</label>
              <select
                name="nationality"
                value={form.nationality}
                onChange={handleChange}
                className="w-full border rounded-lg p-3 mt-1"
              >
                <option>Choose here</option>
                <option value="Indian">Indian</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-600">Marital Status</label>
              <select
                name="maritalStatus"
                value={form.maritalStatus}
                onChange={handleChange}
                className="w-full border rounded-lg p-3 mt-1 relative z-20"
              >
                <option>Choose here</option>
                <option>Single</option>
                <option>Married</option>
              </select>
            </div>
          </div>

          {/* {Aadhar upload} */}
          <div className="right-3.5 top-3.5 mb-4 mt-7">
            <h3 className="text-md font-semibold mb-2">Verify Identity</h3>
            <p className="text-sm text-gray-500 mb-4">
              Upload document for verification
            </p>
            <p className="text-sm text-gray-500 mb-4 mt-1">
              Upload Aadhar <span className="text-red-600">(Required)</span>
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
            <p className="text-sm text-gray-500 mb-4 mt-1">Upload ID Card</p>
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
            <p className="text-sm text-gray-500 mb-4 mt-1">Upload Photo</p>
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

          <button
            onClick={handleSubmit}
            className="w-full bg-blue-600 text-white py-3 rounded-lg my-3"
          >
            Save Tenant
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddGuest;

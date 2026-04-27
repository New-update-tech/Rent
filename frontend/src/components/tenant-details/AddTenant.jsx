import React from "react";
import { ArrowLeft, Upload } from "lucide-react";
import { useEffect } from "react";
import UploadFile from "./UploadFile";
import { FaCamera } from "react-icons/fa";
import Button from "../common/Button";

const AddHouseDetails = ({ onClose, text }) => {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => (document.body.style.overflow = "auto");
  }, []);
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

          <h2 className="text-base font-medium">Add new tenant</h2>
        </div>

        {/* Scrollable Form */}
        <div className="flex-1 overflow-y-auto overflow-x-visible p-6 scroll-smooth">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name */}
            {[
              "House Number",
              "Address",
              "Door number",
              "Relative number",
              "Address",
              "State",
              "City",
              "Religion",
              "Working location",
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
            <div>
              <label className="text-sm text-gray-600">Nationality</label>
              <select className="w-full border rounded-lg p-3 mt-1">
                <option>Choose here</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-600">Marital Status</label>
              <select className="w-full border rounded-lg p-3 mt-1 relative z-20">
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

              <UploadFile />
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

              <UploadFile />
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
            <Button text="Verify PAN" />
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

              <UploadFile />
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
            <Button text="Verify Ration Card" />
          </div>

          {/* {Photo upload} */}
          <div className="right-3.5 top-3.5 mb-4 mt-8">
            <p className="text-sm text-gray-500 mb-4 mt-1">Upload Photo</p>
          </div>
          <div className="mt-8 flex justify-center flex-col items-center gap-4">
            <div className="w-full md:w-[80%]">
              {/* ID Proof uploads*/}

              <UploadFile />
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
            <Button text="Verify Photo" />
          </div>

          {/* {Idcard upload} */}
          <div className="right-3.5 top-3.5 mb-4 mt-8">
            <p className="text-sm text-gray-500 mb-4 mt-1">Upload ID Card</p>
          </div>
          <div className="mt-8 flex justify-center flex-col items-center gap-4">
            <div className="w-full md:w-[80%]">
              {/* ID Proof uploads*/}

              <UploadFile />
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
            <Button text="Verify ID Card" />
          </div>
          <div className="mt-5">
            <Button text="Verify documents" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddHouseDetails;

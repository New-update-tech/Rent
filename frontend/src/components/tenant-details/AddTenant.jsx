import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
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

  const initialForm = {
    tenantName: "",
    phone: "",
    relativeNumber: "",
    houseNumber: "",
    doorNumber: "",
    address: "",
    city: "",
    state: "",
    gender: "",
    religion: "",
    workingLocation: "",
    monthlyRent: "",
    joinDate: "",
    nationality: "",
    maritalStatus: "",
  };

  const [form, setForm] = useState(initialForm);

  const [aadharFile, setAadharFile] = useState(null);
  const [panFile, setPanFile] = useState(null);
  const [rationFile, setRationFile] = useState(null);
  const [idFile, setIdFile] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(photoFile);
    setPhotoPreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [photoFile]);

  const handleSubmit = async (event) => {
    event?.preventDefault?.();

    const requiredFields = [
      ["tenantName", "Tenant Name"],
      ["phone", "Mobile Number"],
      ["city", "District"],
      ["state", "State"],
    ];

    for (const [name, label] of requiredFields) {
      if (!form[name]?.trim()) {
        toast.error(`${label} is required.`);
        return;
      }
    }

    if (submittingRef.current) return;

    submittingRef.current = true;
    setSaving(true);

    try {
      const formData = new FormData();

      Object.keys(form).forEach((key) => {
        formData.append(key, form[key] ?? "");
      });

      if (aadharFile) formData.append("aadharFile", aadharFile);
      if (panFile) formData.append("panFile", panFile);
      if (rationFile) formData.append("rationFile", rationFile);
      if (idFile) formData.append("idFile", idFile);
      if (photoFile) formData.append("photoFile", photoFile);

      // useApi supplies the configured API base URL and authentication behavior.
      const response = await api.post("/api/tenant/add", formData);

      setForm({ ...initialForm });
      setAadharFile(null);
      setPanFile(null);
      setRationFile(null);
      setIdFile(null);
      setPhotoFile(null);

      if (onTenantAdded) {
        try {
          await onTenantAdded();
        } catch (refreshError) {
          console.error("Tenant saved, but list refresh failed:", refreshError);
        }
      }

      toast.success(response?.data?.message || "Tenant added successfully!");
      onClose?.();
    } catch (error) {
      console.error("Unable to add tenant:", error.response?.data || error);
      toast.error(
        error.response?.data?.message ||
          "Unable to add tenant. Please try again.",
      );
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  };

  const uploadSection = (title, id, onChange, required = false) => (
    <section className="mt-8">
      <p className="text-sm text-gray-600 mb-4">
        Upload {title}{" "}
        {required && <span className="text-red-600">(Required)</span>}
      </p>

      <div className="flex flex-col items-center justify-center gap-4">
        <div className="w-full md:w-[80%]">
          <UploadFile id={id} onChange={onChange} />
        </div>
        <p className="text-sm text-gray-500">Or</p>
        <button
          type="button"
          onClick={() =>
            toast("Camera capture is not connected yet. Please upload a file.")
          }
          className="flex items-center gap-2 px-6 py-2 active:scale-95 transition bg-gray-500/15 border border-blue-500 rounded text-blue-500 text-sm font-medium"
        >
          <FaCamera />
          Take photo
        </button>
      </div>
    </section>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-tenant-title"
        className="relative bg-white w-[95%] max-w-5xl h-[90vh] rounded-2xl shadow-xl z-10 flex flex-col overflow-hidden"
      >
        <div className="flex items-center gap-4 px-6 py-4 border-b">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 px-3 py-1 border rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft size={15} />
            Back
          </button>

          <h2 id="add-tenant-title" className="text-base font-medium">
            🏠 Add New Tenant
          </h2>
        </div>

        <form
          className="flex-1 min-h-0 overflow-y-auto overflow-x-visible p-6 scroll-smooth"
          onSubmit={handleSubmit}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Tenant Name */}
            <div>
              <label htmlFor="tenantName" className="text-sm text-gray-600">
                Tenant Name *
              </label>
              <input
                id="tenantName"
                type="text"
                name="tenantName"
                value={form.tenantName}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-3 mt-1"
                placeholder="Enter tenant name"
              />
            </div>

            {/* Mobile Number */}
            <div>
              <label htmlFor="phone" className="text-sm text-gray-600">
                Mobile Number *
              </label>
              <input
                id="phone"
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-3 mt-1"
                placeholder="Enter mobile number"
              />
            </div>

            {/* Marital Status */}
            <div>
              <label htmlFor="maritalStatus" className="text-sm text-gray-600">
                Marital Status
              </label>
              <select
                id="maritalStatus"
                name="maritalStatus"
                value={form.maritalStatus}
                onChange={handleChange}
                className="w-full border rounded-lg p-3 mt-1 bg-white"
              >
                <option value="">Select marital status</option>
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widowed</option>
              </select>
            </div>

            {/* Gender */}
            <div>
              <label htmlFor="gender" className="text-sm text-gray-600">
                Gender
              </label>
              <select
                id="gender"
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className="w-full border rounded-lg p-3 mt-1 bg-white"
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            {/* District: retain the existing city backend field */}
            <div>
              <label htmlFor="city" className="text-sm text-gray-600">
                District *
              </label>
              <input
                id="city"
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-3 mt-1"
                placeholder="Enter district"
              />
            </div>

            {/* State */}
            <div>
              <label htmlFor="state" className="text-sm text-gray-600">
                State *
              </label>
              <input
                id="state"
                type="text"
                name="state"
                value={form.state}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-3 mt-1"
                placeholder="Enter state"
              />
            </div>
          </div>

          <div className="mt-6 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={() => setShowMoreDetails((previous) => !previous)}
              aria-expanded={showMoreDetails}
              className="flex w-full items-center justify-between rounded-lg bg-gray-50 px-4 py-3 text-left font-semibold text-gray-800 hover:bg-gray-100"
            >
              <span>More Details (Optional)</span>
              <span className="text-xl">{showMoreDetails ? "−" : "+"}</span>
            </button>

            {showMoreDetails && (
              <div className="mt-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { label: "Door Number", name: "doorNumber", type: "text" },
                    {
                      label: "Relative Number",
                      name: "relativeNumber",
                      type: "tel",
                    },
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
                      <label
                        className="text-sm text-gray-600"
                        htmlFor={field.name}
                      >
                        {field.label}
                      </label>
                      <input
                        id={field.name}
                        type={field.type || "text"}
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        min={field.type === "number" ? "0" : undefined}
                        className="w-full border rounded-lg p-3 mt-1"
                        placeholder={
                          field.type === "date"
                            ? undefined
                            : `Enter ${field.label}`
                        }
                      />
                    </div>
                  ))}

                  <div>
                    <label
                      className="text-sm text-gray-600"
                      htmlFor="nationality"
                    >
                      Nationality
                    </label>
                    <select
                      id="nationality"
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

                  <div>
                    <label
                      className="text-sm text-gray-600"
                      htmlFor="maritalStatus"
                    >
                      Marital Status
                    </label>
                    <select
                      id="maritalStatus"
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

                <div className="mt-7">
                  <h3 className="text-md font-semibold mb-2">
                    Verify Identity
                  </h3>
                  <p className="text-sm text-gray-500">
                    Upload documents for verification.
                  </p>
                </div>

                {uploadSection("Aadhar", "aadhar", setAadharFile, true)}
                <div className="mt-5">
                  <Button text="Verify Aadhar" />
                </div>
                {uploadSection("PAN", "pan", setPanFile, true)}
                {uploadSection("Ration Card", "ration", setRationFile)}
                {uploadSection("ID Card", "id", setIdFile)}
              </div>
            )}
          </div>
          {/* TENANT PHOTO */}
          <div className="mt-6 rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-800 mb-3">Tenant Photo</h3>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="w-28 h-28 rounded-full overflow-hidden border bg-gray-50 flex items-center justify-center">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Tenant photo preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FaCamera className="text-3xl text-gray-400" />
                )}
              </div>

              <div className="flex-1 w-full">
                <UploadFile id="tenant-photo" onChange={setPhotoFile} />

                <p className="text-sm text-gray-500 mt-2">
                  Choose a photo of the tenant. You can preview it before
                  saving.
                </p>

                {photoFile && (
                  <button
                    type="button"
                    onClick={() => setPhotoFile(null)}
                    className="mt-2 text-sm text-red-600 hover:underline"
                  >
                    Remove photo
                  </button>
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-blue-600 text-white py-3 rounded-lg my-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? "Saving Tenant..." : "Save Tenant"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddTenant;

import { useNavigate } from "react-router-dom";
import { businessTypes } from "../../../data/businessTypes";
import { industries } from "../../../data/industries";
import { indianStates } from "../../../constants/indianStates";
import { locationData } from "../../../constants/locationData";
import useApi from "../../../hook/useApi.js";

const BusinessTenantForm = ({
  formData,
  handleChange,
  handleSubmit,
  districts = [],
  cities = [],
  properties = [],
  isEdit = false,
}) => {
  const api = useApi();
  const navigate = useNavigate();

  return (
    <form onSubmit={handleSubmit} className="p-6">
      <div className="bg-white rounded-xl shadow-md p-6 mt-6">
        <h2 className="text-xl font-bold text-orange-600 mb-6">
          🏢 Company Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Company Name */}
          <div>
            <label className="block mb-2 font-medium">Company Name *</label>

            <input
              type="text"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Business Type */}
          <div>
            <label className="block mb-2 font-medium">Business Type *</label>

            <select
              name="businessType"
              value={formData.businessType}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            >
              <option value="">Select Business Type</option>

              {businessTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Industry */}
          <div>
            <label className="block mb-2 font-medium">Industry</label>

            <select
              name="industry"
              value={formData.industry}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            >
              <option value="">Select Industry</option>

              {industries.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
          </div>

          {/* GST */}
          <div>
            <label className="block mb-2 font-medium">GST Number *</label>

            <input
              type="text"
              name="gstNumber"
              value={formData.gstNumber}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* PAN */}
          <div>
            <label className="block mb-2 font-medium">PAN Number *</label>

            <input
              type="text"
              name="panNumber"
              value={formData.panNumber}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* CIN */}
          <div>
            <label className="block mb-2 font-medium">CIN Number</label>

            <input
              type="text"
              name="cinNumber"
              value={formData.cinNumber}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Registration Number */}
          <div>
            <label className="block mb-2 font-medium">
              Registration Number
            </label>

            <input
              type="text"
              name="registrationNumber"
              value={formData.registrationNumber}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Incorporation Date */}
          <div>
            <label className="block mb-2 font-medium">Incorporation Date</label>

            <input
              type="date"
              name="incorporationDate"
              value={formData.incorporationDate}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mt-8">
        <h2 className="text-xl font-bold text-orange-600 mb-6">
          📍 Registered Company Address
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Address */}
          <div className="md:col-span-2">
            <label className="block mb-2 font-medium">Registered Address</label>

            <textarea
              rows={3}
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* State */}
          <div>
            <label className="block mb-2 font-medium">State</label>

            <select
              name="state"
              value={formData.state}
              onChange={handleChange}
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
              disabled={!formData.state}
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
              disabled={!formData.district}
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
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Landmark */}
          <div className="md:col-span-2">
            <label className="block mb-2 font-medium">Landmark</label>

            <input
              type="text"
              name="landmark"
              value={formData.landmark}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mt-8">
        <h2 className="text-xl font-bold text-orange-600 mb-6">
          👤 Primary Contact Person
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Contact Person */}
          <div>
            <label className="block mb-2 font-medium">
              Contact Person Name *
            </label>

            <input
              type="text"
              name="contactPersonName"
              value={formData.contactPersonName}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Designation */}
          <div>
            <label className="block mb-2 font-medium">Designation *</label>

            <input
              type="text"
              name="designation"
              value={formData.designation}
              onChange={handleChange}
              placeholder="Manager / Director / Owner"
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Mobile */}
          <div>
            <label className="block mb-2 font-medium">Mobile Number *</label>

            <input
              type="tel"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Alternate Mobile */}
          <div>
            <label className="block mb-2 font-medium">Alternate Number</label>

            <input
              type="tel"
              name="alternateMobile"
              value={formData.alternateMobile}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block mb-2 font-medium">Email Address *</label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* ID Proof */}
          <div>
            <label className="block mb-2 font-medium">ID Proof Type</label>

            <select
              name="idProofType"
              value={formData.idProofType}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            >
              <option value="">Select ID Proof</option>
              <option value="Aadhaar">Aadhaar</option>
              <option value="PAN">PAN Card</option>
              <option value="Passport">Passport</option>
              <option value="Driving Licence">Driving Licence</option>
              <option value="Voter ID">Voter ID</option>
            </select>
          </div>

          {/* ID Number */}
          <div className="md:col-span-2">
            <label className="block mb-2 font-medium">ID Proof Number</label>

            <input
              type="text"
              name="idProofNumber"
              value={formData.idProofNumber}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mt-8">
        <h2 className="text-xl font-bold text-orange-600 mb-6">
          📄 Lease & Rental Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Property */}
          <div>
            <label className="block mb-2 font-medium">
              Commercial Property *
            </label>

            <select
              name="propertyId"
              value={formData.propertyId}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            >
              <option value="">Select Property</option>

              {properties.map((property) => (
                <option key={property._id} value={property._id}>
                  {property.propertyName}
                </option>
              ))}
            </select>
          </div>

          {/* Rent */}
          <div>
            <label className="block mb-2 font-medium">Monthly Rent</label>

            <input
              type="number"
              name="monthlyRent"
              value={formData.monthlyRent}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Security Deposit */}
          <div>
            <label className="block mb-2 font-medium">Security Deposit</label>

            <input
              type="number"
              name="securityDeposit"
              value={formData.securityDeposit}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Lease Start */}
          <div>
            <label className="block mb-2 font-medium">Lease Start Date</label>

            <input
              type="date"
              name="leaseStartDate"
              value={formData.leaseStartDate}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Lease End */}
          <div>
            <label className="block mb-2 font-medium">Lease End Date</label>

            <input
              type="date"
              name="leaseEndDate"
              value={formData.leaseEndDate}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Rent Due Day */}
          <div>
            <label className="block mb-2 font-medium">Rent Due Day</label>

            <select
              name="rentDueDay"
              value={formData.rentDueDay}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            >
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </div>

          {/* Lease Status */}
          <div>
            <label className="block mb-2 font-medium">Lease Status</label>

            <select
              name="leaseStatus"
              value={formData.leaseStatus}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            >
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Expired">Expired</option>
              <option value="Terminated">Terminated</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mt-8">
        <h2 className="text-xl font-bold text-orange-600 mb-6">
          📂 Company Documents
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block mb-2 font-medium">GST Certificate</label>

            {isEdit &&
              formData.gstCertificate &&
              typeof formData.gstCertificate === "string" && (
                <a
                  href={`https://rentapp-api-vxdq.onrender.com${formData.gstCertificate}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline block mb-2"
                >
                  View Existing GST Certificate
                </a>
              )}

            <input
              type="file"
              name="gstCertificate"
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />

            {isEdit && (
              <p className="text-xs text-gray-500">
                Upload only if you want to replace the current file.
              </p>
            )}
          </div>

          <div>
            <label className="block mb-2 font-medium">PAN Card</label>

            {isEdit &&
              formData.incorporationCertificate &&
              typeof formData.incorporationCertificate === "string" && (
                <a
                  href={`https://rentapp-api-vxdq.onrender.com${formData.incorporationCertificate}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline block mb-2"
                >
                  View Existing PAN Card
                </a>
              )}

            <input
              type="file"
              name="incorporationCertificate"
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />

            {isEdit && (
              <p className="text-xs text-gray-500">
                Upload only if you want to replace the current file.
              </p>
            )}
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Certificate of Incorporation
            </label>

            {isEdit &&
              formData.incorporationCertificate &&
              typeof formData.incorporationCertificate === "string" && (
                <a
                  href={`https://rentapp-api-vxdq.onrender.com${formData.incorporationCertificate}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline block mb-2"
                >
                  View Existing PAN Card
                </a>
              )}

            <input
              type="file"
              name="incorporationCertificate"
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />

            {isEdit && (
              <p className="text-xs text-gray-500">
                Upload only if you want to replace the current file.
              </p>
            )}
          </div>

          <div>
            <label className="block mb-2 font-medium">Trade Licence</label>

            {isEdit &&
              formData.tradeLicense &&
              typeof formData.tradeLicense === "string" && (
                <a
                  href={`https://rentapp-api-vxdq.onrender.com${formData.tradeLicense}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline block mb-2"
                >
                  View Existing PAN Card
                </a>
              )}

            <input
              type="file"
              name="tradeLicense"
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />

            {isEdit && (
              <p className="text-xs text-gray-500">
                Upload only if you want to replace the current file.
              </p>
            )}
          </div>

          <div>
            <label className="block mb-2 font-medium">Company logo</label>

            {isEdit &&
              formData.companyLogo &&
              typeof formData.companyLogo === "string" && (
                <a
                  href={`https://rentapp-api-vxdq.onrender.com${formData.companyLogo}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline block mb-2"
                >
                  View Existing PAN Card
                </a>
              )}

            <input
              type="file"
              name="companyLogo"
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />

            {isEdit && (
              <p className="text-xs text-gray-500">
                Upload only if you want to replace the current file.
              </p>
            )}
          </div>
          <div>
            <label className="block mb-2 font-medium">
              Authorized person ID proof
            </label>

            {isEdit &&
              formData.idProofDocument &&
              typeof formData.idProofDocument === "string" && (
                <a
                  href={`https://rentapp-api-vxdq.onrender.com${formData.idProofDocument}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline block mb-2"
                >
                  View Existing PAN Card
                </a>
              )}

            <input
              type="file"
              name="idProofDocument"
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />

            {isEdit && (
              <p className="text-xs text-gray-500">
                Upload only if you want to replace the current file.
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-4 mt-10">
        <button
          type="button"
          onClick={() => navigate("/business-tenant")}
          className="px-6 py-3 rounded-lg border"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg"
        >
          {isEdit ? "Update Business Tenant" : "Save Business Tenant"}
        </button>
      </div>
    </form>
  );
};
export default BusinessTenantForm;

import React from "react";

const LeaseAgreementForm = ({
  formData,
  handleChange,
  handleSubmit,
  tenants,
  properties,
  selectedTenant,
  selectedProperty,
}) => {
  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* ================= Business Tenant ================= */}

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-bold mb-6 border-b pb-3">
          🏢 Business Tenant
        </h2>

        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="font-medium">Select Company</label>

            <select
              name="tenantId"
              value={formData.tenantId}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
            >
              <option value="">Select Company</option>

              {tenants.map((tenant) => (
                <option key={tenant._id} value={tenant._id}>
                  {tenant.companyName}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Company Name"
            value={selectedTenant?.companyName || ""}
            readOnly
          />

          <Input
            label="Business Type"
            value={selectedTenant?.businessType || ""}
            readOnly
          />

          <Input
            label="Industry"
            value={selectedTenant?.industry || ""}
            readOnly
          />

          <Input
            label="Contact Person"
            value={selectedTenant?.contactPersonName || ""}
            readOnly
          />

          <Input label="Phone" value={selectedTenant?.mobile || ""} readOnly />

          <Input label="Email" value={selectedTenant?.email || ""} readOnly />

          <Input
            label="GST Number"
            value={selectedTenant?.gstNumber || ""}
            readOnly
          />
        </div>
      </div>

      {/* ================= Property ================= */}

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-bold mb-6 border-b pb-3">
          🏬 Commercial Property
        </h2>

        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="font-medium">Select Property</label>

            <select
              name="propertyId"
              value={formData.propertyId}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
            >
              <option value="">Select Property</option>

              {properties.map((property) => (
                <option key={property._id} value={property._id}>
                  {property.propertyName}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Property Name"
            value={selectedProperty?.propertyName || ""}
            readOnly
          />

          <Input
            label="Building"
            value={selectedProperty?.buildingName || ""}
            readOnly
          />

          <Input label="Floor" value={selectedProperty?.floor || ""} readOnly />

          <Input label="Monthly Rent" value={formData.monthlyRent} readOnly />

          <Input
            label="Security Deposit"
            value={formData.securityDeposit}
            readOnly
          />

          <Input
            label="Maintenance"
            value={formData.maintenanceCharge}
            readOnly
          />
        </div>
      </div>

      {/* ================= Agreement ================= */}

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-bold mb-6 border-b pb-3">
          📄 Agreement Details
        </h2>

        <div className="grid md:grid-cols-3 gap-5">
          <Input
            label="Lease Number"
            name="leaseNumber"
            value={formData.leaseNumber}
            readOnly
          />

          <Input
            label="Agreement Date"
            type="date"
            name="agreementDate"
            value={formData.agreementDate}
            onChange={handleChange}
          />

          <Input
            label="Lease Start"
            type="date"
            name="leaseStartDate"
            value={formData.leaseStartDate}
            onChange={handleChange}
          />

          <Input
            label="Lease End"
            type="date"
            name="leaseEndDate"
            value={formData.leaseEndDate}
            onChange={handleChange}
          />

          <Input
            label="Rent Due Day"
            type="number"
            name="rentDueDay"
            value={formData.rentDueDay}
            onChange={handleChange}
          />

          <Input
            label="Notice Period (Days)"
            type="number"
            name="noticePeriod"
            value={formData.noticePeriod}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* ================= Financial ================= */}

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-bold mb-6 border-b pb-3">
          💰 Financial Details
        </h2>

        <div className="grid md:grid-cols-3 gap-5">
          <Input
            label="Advance Paid"
            name="advancePaid"
            value={formData.advancePaid}
            onChange={handleChange}
          />

          <Input
            label="Late Fee"
            name="lateFee"
            value={formData.lateFee}
            onChange={handleChange}
          />

          <Input
            label="GST %"
            name="gstPercentage"
            value={formData.gstPercentage}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* ================= Terms ================= */}

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-bold mb-6 border-b pb-3">
          📜 Terms & Conditions
        </h2>

        <textarea
          rows={8}
          name="terms"
          value={formData.terms}
          onChange={handleChange}
          className="w-full border rounded-lg p-4"
        />
      </div>

      {/* ================= Documents ================= */}

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-bold mb-6 border-b pb-3">📎 Documents</h2>

        <div className="grid md:grid-cols-2 gap-5">
          <FileInput
            label="Agreement PDF"
            name="agreementFile"
            onChange={handleChange}
          />

          <FileInput
            label="Signed Agreement"
            name="signedAgreement"
            onChange={handleChange}
          />

          <FileInput
            label="Owner Signature"
            name="ownerSignature"
            onChange={handleChange}
          />

          <FileInput
            label="Tenant Signature"
            name="tenantSignature"
            onChange={handleChange}
          />
        </div>
      </div>

      {/* ================= Buttons ================= */}

      <div className="flex justify-end gap-4">
        <button type="button" className="px-6 py-3 rounded-lg bg-gray-300">
          Cancel
        </button>

        <button
          type="submit"
          className="px-8 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
        >
          Save Agreement
        </button>
      </div>
    </form>
  );
};

const Input = ({ label, ...props }) => (
  <div>
    <label className="block mb-2 font-medium">{label}</label>

    <input {...props} className="w-full border rounded-lg p-3 bg-white" />
  </div>
);

const FileInput = ({ label, name, onChange }) => (
  <div>
    <label className="block mb-2 font-medium">{label}</label>

    <input
      type="file"
      name={name}
      onChange={onChange}
      className="w-full border rounded-lg p-3"
    />
  </div>
);

export default LeaseAgreementForm;

import React from "react";

const LeaseForm = ({
  formData,
  handleChange,
  handleSubmit,
  tenants,
  properties,
  selectedTenant,
  selectedProperty,
}) => {
  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl shadow-lg p-8 space-y-8"
    >
      {/* ===========================
            Business Tenant
      ============================ */}

      <div>
        <h2 className="text-xl font-bold text-gray-800 border-b pb-2">
          Business Tenant
        </h2>

        <div className="grid md:grid-cols-2 gap-5 mt-5">
          <div>
            <label className="block font-medium mb-2">
              Select Business Tenant
            </label>

            <select
              name="tenantId"
              value={formData.tenantId}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              required
            >
              <option value="">Select Tenant</option>

              {tenants.map((tenant) => (
                <option key={tenant._id} value={tenant._id}>
                  {tenant.companyName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedTenant && (
          <div className="grid md:grid-cols-2 gap-4 mt-6 bg-gray-50 p-5 rounded-lg">
            <Info title="Company" value={selectedTenant.companyName} />
            <Info title="Business Type" value={selectedTenant.businessType} />
            <Info title="Industry" value={selectedTenant.industry} />
            <Info
              title="Contact Person"
              value={selectedTenant.contactPersonName}
            />
            <Info title="Phone" value={selectedTenant.mobile} />
            <Info title="Email" value={selectedTenant.email} />
            <Info title="GST" value={selectedTenant.gstNumber} />
          </div>
        )}
      </div>

      {/* ===========================
            Property
      ============================ */}

      <div>
        <h2 className="text-xl font-bold text-gray-800 border-b pb-2">
          Commercial Property
        </h2>

        <div className="grid md:grid-cols-2 gap-5 mt-5">
          <div>
            <label className="block font-medium mb-2">Select Property</label>

            <select
              name="propertyId"
              value={formData.propertyId}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              required
            >
              <option value="">Select Property</option>

              {properties.map((property) => (
                <option key={property._id} value={property._id}>
                  {property.propertyName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedProperty && (
          <div className="grid md:grid-cols-2 gap-4 mt-6 bg-gray-50 p-5 rounded-lg">
            <Info title="Property" value={selectedProperty.propertyName} />
            <Info title="Building" value={selectedProperty.buildingName} />
            <Info title="Address" value={selectedProperty.address} />
            <Info
              title="Monthly Rent"
              value={`₹ ${selectedProperty.monthlyRent}`}
            />
            <Info
              title="Security Deposit"
              value={`₹ ${selectedProperty.securityDeposit}`}
            />
            <Info
              title="Maintenance"
              value={`₹ ${selectedProperty.maintenanceCharge}`}
            />
          </div>
        )}
      </div>

      {/* ===========================
            Agreement
      ============================ */}

      <div>
        <h2 className="text-xl font-bold text-gray-800 border-b pb-2">
          Agreement Details
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 mt-5">
          <Input
            label="Agreement Date"
            name="agreementDate"
            type="date"
            value={formData.agreementDate}
            onChange={handleChange}
          />

          <Input
            label="Lease Start"
            name="leaseStartDate"
            type="date"
            value={formData.leaseStartDate}
            onChange={handleChange}
          />

          <Input
            label="Lease End"
            name="leaseEndDate"
            type="date"
            value={formData.leaseEndDate}
            onChange={handleChange}
          />

          <div>
            <label className="block font-medium mb-2">Lease Type</label>

            <select
              name="leaseType"
              value={formData.leaseType}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            >
              <option>Monthly</option>
              <option>Yearly</option>
              <option>Long Term</option>
            </select>
          </div>
        </div>
      </div>

      {/* ===========================
            Notes
      ============================ */}

      <div>
        <label className="block font-medium mb-2">Notes</label>

        <textarea
          rows={4}
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
        />
      </div>

      {/* ===========================
            Buttons
      ============================ */}

      <div className="flex justify-end gap-4">
        <button type="button" className="px-6 py-3 rounded-lg bg-gray-200">
          Cancel
        </button>

        <button
          type="submit"
          className="px-8 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
        >
          Save Lease
        </button>
      </div>
    </form>
  );
};

const Info = ({ title, value }) => (
  <div>
    <p className="text-sm text-gray-500">{title}</p>
    <p className="font-semibold">{value || "-"}</p>
  </div>
);

const Input = ({ label, ...props }) => (
  <div>
    <label className="block font-medium mb-2">{label}</label>
    <input {...props} className="w-full border rounded-lg p-3" required />
  </div>
);

export default LeaseForm;

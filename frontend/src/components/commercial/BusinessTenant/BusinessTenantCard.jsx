import React from "react";
import { useNavigate } from "react-router-dom";

const BusinessTenantCard = ({ tenant }) => {
  const navigate = useNavigate();
  return (
    <div className="bg-white rounded-xl shadow-md p-5 hover:shadow-lg transition">
      <h2 className="text-xl font-bold text-orange-600">
        {tenant.companyName}
      </h2>

      <div className="mt-4 space-y-2">
        <p>
          <strong>Business Type:</strong> {tenant.businessType}
        </p>

        <p>
          <strong>Industry:</strong> {tenant.industry}
        </p>

        <p>
          <strong>Contact:</strong> {tenant.contactPerson}
        </p>

        <p>
          <strong>Rent:</strong> ₹{tenant.monthlyRent}
        </p>

        <p>
          <strong>Property:</strong> {tenant.propertyId?.propertyName || "-"}
        </p>
      </div>

      <div className="mt-5 flex justify-between">
        <button
          onClick={() => navigate(`/commercial/business-tenant/${tenant._id}`)}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg"
        >
          👁 View
        </button>

        <button
          onClick={() =>
            navigate(`/commercial/business-tenant/edit/${tenant._id}`)
          }
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
        >
          ✏ Edit
        </button>

        <button className="bg-red-500 text-white px-4 py-2 rounded-lg">
          🗑 Delete
        </button>
      </div>
    </div>
  );
};

export default BusinessTenantCard;

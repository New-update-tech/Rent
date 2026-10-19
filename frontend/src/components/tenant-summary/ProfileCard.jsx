import React from "react";
import useApi from "../../hook/useApi";

const ProfileCard = ({ tenant, allocation }) => {
  const api = useApi();
  return (
    <div className="bg-white rounded-2xl shadow-md p-6 flex items-center gap-6">
      {tenant.photoFile ? (
        <img
          src={tenant.photoFile}
          alt={`${tenant.tenantName || "Tenant"} profile`}
          className="h-12 w-12 rounded-full object-cover"
          onError={(e) => {
            console.error("Tenant photo failed to load:", e.currentTarget.src);
          }}
        />
      ) : (
        <div className="h-12 w-12 rounded-full bg-gray-200" />
      )}
      <div className="flex-1">
        <h1 className="text-3xl font-bold">{tenant.tenantName}</h1>

        <p className="text-gray-500 mt-2">📞 {tenant.phone}</p>

        <p className="text-gray-500">
          👨‍👩‍👧 Members : {allocation?.totalMembers || 0}
        </p>
      </div>

      <span
        className={`px-5 py-2 rounded-full font-semibold ${
          allocation?.status === "Active"
            ? "bg-green-100 text-green-700"
            : "bg-red-100 text-red-700"
        }`}
      >
        {allocation?.status || "Pending"}
      </span>
    </div>
  );
};

export default ProfileCard;

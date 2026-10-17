import React from "react";
import useApi from "../../hook/useApi";

const ProfileCard = ({ tenant, allocation }) => {
  const api = useApi();
  return (
    <div className="bg-white rounded-2xl shadow-md p-6 flex items-center gap-6">
      <img
        src={
          tenant.photoFile
            ? `/uploads/${tenant.photoFile}`
            : "/default-photo.png"
        }
        alt={tenant.tenantName}
        className="w-28 h-28 rounded-full object-cover border-4 border-blue-100"
      />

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

import React from "react";
import useApi from "../../hook/useApi";
const DEFAULT_AVATAR = "/default-avatar.png";

const ProfileCard = ({ tenant, allocation }) => {
  const api = useApi();
  const photoUrl = tenant?.photoFile || DEFAULT_AVATAR;
  return (
    <div className="bg-white rounded-2xl shadow-md p-6 flex items-center gap-6">
      <img
        key={photoUrl}
        src={photoUrl}
        alt={tenant?.tenantName || "Tenant"}
        className="h-16 w-16 rounded-full object-cover shrink-0"
        onError={(e) => {
          if (e.currentTarget.src !== window.location.origin + DEFAULT_AVATAR) {
            e.currentTarget.src = DEFAULT_AVATAR;
          }
        }}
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

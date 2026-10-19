import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import useApi from "../../hook/useApi";

const TenantCard = ({ refreshRef }) => {
  const [tenants, setTenants] = useState([]);
  const { getToken } = useAuth();
  const api = useApi();

  const fetchTenants = async () => {
    try {
      const token = await getToken();

      console.log("🔥 TOKEN EXISTS:", !!token);

      const authTest = await api.get("/api/auth-test", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("🔥 AUTH TEST RESPONSE:", authTest.data);

      console.log("Clerk token exists:", !!token);

      const res = await api.get("/api/tenant/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTenants(res.data.data);
    } catch (error) {
      if (error.response) {
        console.error("API error:", error.response.data);
        console.error("Status:", error.response.status);
      } else {
        console.error("Network error:", error.message);
      }
    }
  };

  useEffect(() => {
    if (refreshRef) {
      refreshRef.current = fetchTenants;
    }

    fetchTenants();

    return () => {
      if (refreshRef) {
        refreshRef.current = null;
      }
    };
  }, []);

  return (
    <div className="flex flex-wrap gap-2 w-full py-2 border border-gray-200 rounded-2xl bg-white -mt-4 justify-center">
      {tenants.map((tenant) => (
        <div
          key={tenant._id}
          className="w-70 bg-white rounded-2xl overflow-hidden border border-gray-200 hover:-translate-y-1 transition duration-300 cursor-pointer"
        >
          <div className="flex items-center gap-3 p-4">
            <div className="w-12 h-12 rounded-full overflow-hidden shrink-0">
              <img
                src={
                  tenant.photoFile?.startsWith("http")
                    ? tenant.photoFile
                    : tenant.photoFile
                      ? `/uploads/${tenant.photoFile}`
                      : "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=200"
                }
                alt={tenant.tenantName || "Tenant"}
                className="w-full h-full object-cover"
                onError={(e) => {
                  console.error(
                    "Tenant photo failed to load:",
                    tenant.photoFile,
                  );

                  e.currentTarget.onerror = null;
                  e.currentTarget.src =
                    "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=200";
                }}
              />
            </div>

            <div className="flex flex-col gap-0.5">
              <p className="font-medium">{tenant.tenantName}</p>

              <p className="text-gray-500 text-xs">{tenant.phone}</p>

              <p className="text-gray-500 text-xs">
                {tenant.city}, {tenant.state}
              </p>
            </div>
          </div>

          <div className="bg-[#E5EDF3] w-full rounded-lg flex justify-end py-1.5 pr-2">
            <p className="text-gray-600 text-xs">₹ {tenant.monthlyRent}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TenantCard;

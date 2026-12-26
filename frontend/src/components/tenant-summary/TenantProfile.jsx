import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import ProfileCard from "./ProfileCard";
import ReceiptDialog from "../payment/ReceiptDialog";
import useApi from "../../hook/useApi";

const TenantProfile = () => {
  const { id } = useParams();
  const api = useApi();

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  useEffect(() => {
    fetchSummary();
  }, [id]);

  const fetchSummary = async () => {
    try {
      const res = await api.get(`/api/tenant/summary/${id}`);

      setSummary(res.data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center text-xl font-semibold py-20">Loading...</div>
    );
  }

  if (!summary) {
    return (
      <div className="text-center text-red-500 py-20">Tenant not found</div>
    );
  }

  const { tenant, allocation, house } = summary;
  const isVacated =
    tenant.status === "Inactive / Vacated" || allocation?.status === "Vacated";
  const displayStatus = isVacated
    ? "Inactive / Vacated"
    : allocation?.status || tenant.status || "Not Allocated";
  const occupiedDate =
    allocation?.keyHandoverDate || tenant.occupiedDate || tenant.joinDate;
  const vacatedDate = allocation?.vacateDate || tenant.vacatedDate || null;
  const documents = [
    {
      title: "Aadhaar Card",
      file: tenant.aadharFile,
      icon: "🪪",
    },
    {
      title: "PAN Card",
      file: tenant.panFile,
      icon: "💳",
    },
    {
      title: "Ration Card",
      file: tenant.rationFile,
      icon: "🏠",
    },
    {
      title: "ID Proof",
      file: tenant.idFile,
      icon: "🆔",
    },
    {
      title: "Profile Photo",
      file: tenant.photoFile,
      icon: "📸",
    },
  ];

  return (
    <div className="space-y-6">
      {isVacated && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>View Only — Inactive / Vacated:</strong> This tenant has
            completed send-off settlement and cannot be edited.
          </span>
          {vacatedDate && (
            <span className="font-semibold">
              Vacated on {new Date(vacatedDate).toLocaleDateString("en-GB")}
            </span>
          )}
        </div>
      )}

      {/* Profile Card */}
      <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
          <img
            key={tenant.photoFile || tenant._id}
            src={tenant.photoFile || "/default-avatar.png"}
            alt={tenant.tenantName || "Tenant"}
            className="w-24 h-24 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-orange-400 shrink-0"
            onError={(e) => {
              console.error("Profile photo failed:", tenant.photoFile);
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/default-avatar.png";
            }}
          />

          <div className="flex-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold truncate">
              {tenant.tenantName}
            </h1>

            <p className="text-gray-500 mt-1">📞 {tenant.phone}</p>

            <p className="text-gray-500">📍 {house?.city || tenant.city}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs sm:text-sm font-semibold ${
                  isVacated
                    ? "bg-red-100 text-red-700"
                    : "bg-green-100 text-green-700"
                }`}
              >
                {displayStatus}
              </span>

              <span className="px-3 py-1 rounded-full text-xs sm:text-sm bg-blue-100 text-blue-700">
                Occupied:{" "}
                {occupiedDate
                  ? new Date(occupiedDate).toLocaleDateString("en-GB")
                  : "-"}
              </span>

              {vacatedDate && (
                <span className="px-3 py-1 rounded-full text-xs sm:text-sm bg-gray-200 text-gray-800">
                  Vacated: {new Date(vacatedDate).toLocaleDateString("en-GB")}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Property Details */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-6">🏠 Property Details</h2>

        {house ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <p className="text-gray-500">Property Number</p>
              <h3 className="font-semibold">{house.houseNumber}</h3>
            </div>

            <div>
              <p className="text-gray-500">Door Number</p>
              <h3 className="font-semibold">{house.doorNumber}</h3>
            </div>

            <div>
              <p className="text-gray-500">Floor</p>
              <h3 className="font-semibold">{house.floor}</h3>
            </div>

            <div>
              <p className="text-gray-500">Room Type</p>
              <h3 className="font-semibold">{house.roomType}</h3>
            </div>

            <div>
              <p className="text-gray-500">Area</p>
              <h3 className="font-semibold">{house.city}</h3>
            </div>

            <div>
              <p className="text-gray-500">District</p>
              <h3 className="font-semibold">{house.district}</h3>
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <p className="text-gray-500">Address</p>
              <h3 className="font-semibold">{house.address}</h3>
            </div>
          </div>
        ) : (
          <div className="text-center py-10">
            <div className="text-6xl mb-4">🏠</div>

            <h3 className="text-xl font-semibold">No Property Allocated</h3>

            <p className="text-gray-500 mt-2">
              This tenant has not been assigned a house yet.
            </p>
          </div>
        )}
      </div>

      {/* Rent Details */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-6">💰 Rent Details</h2>

        {allocation ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <p className="text-gray-500">Monthly Rent</p>
              <h3 className="font-bold text-green-600 text-xl">
                ₹ {allocation.rentAmount?.toLocaleString()}
              </h3>
            </div>

            <div>
              <p className="text-gray-500">Advance Amount</p>
              <h3 className="font-semibold">
                ₹ {allocation.advanceAmount?.toLocaleString()}
              </h3>
            </div>

            <div>
              <p className="text-gray-500">Status</p>

              <span
                className={`px-3 py-1 rounded-full text-white text-xs font-semibold ${
                  isVacated ? "bg-red-500" : "bg-green-500"
                }`}
              >
                {displayStatus}
              </span>
            </div>

            <div>
              <p className="text-gray-500">Key Handover</p>
              <h3 className="font-semibold">
                {new Date(allocation.keyHandoverDate).toLocaleDateString()}
              </h3>
            </div>

            <div>
              <p className="text-gray-500">Vacate Date</p>
              <h3 className="font-semibold">
                {allocation.vacateDate
                  ? new Date(allocation.vacateDate).toLocaleDateString()
                  : "Still Occupied"}
              </h3>
            </div>

            <div>
              <p className="text-gray-500">Total Members</p>
              <h3 className="font-semibold">{allocation.totalMembers}</h3>
            </div>
          </div>
        ) : (
          <div className="text-center py-10">
            <div className="text-6xl mb-4">💰</div>

            <h3 className="text-xl font-semibold">No Rent Information</h3>

            <p className="text-gray-500 mt-2">
              Rent details will appear after house allocation.
            </p>
          </div>
        )}
      </div>

      {/* Personal Information */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-6">👤 Personal Information</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <p className="text-gray-500">Nationality</p>
            <h3 className="font-semibold">{tenant.nationality || "-"}</h3>
          </div>

          <div>
            <p className="text-gray-500">Religion</p>
            <h3 className="font-semibold">{tenant.religion || "-"}</h3>
          </div>

          <div>
            <p className="text-gray-500">Marital Status</p>
            <h3 className="font-semibold">{tenant.maritalStatus || "-"}</h3>
          </div>

          <div>
            <p className="text-gray-500">Working Location</p>
            <h3 className="font-semibold">{tenant.workingLocation || "-"}</h3>
          </div>

          <div>
            <p className="text-gray-500">Relative Number</p>
            <h3 className="font-semibold">{tenant.relativeNumber || "-"}</h3>
          </div>

          <div>
            <p className="text-gray-500">Total Members</p>
            <h3 className="font-semibold">
              {allocation?.totalMembers || tenant.totalMembers || "-"}
            </h3>
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <p className="text-gray-500">Address</p>
            <h3 className="font-semibold">{tenant.address}</h3>
          </div>
        </div>
      </div>

      {/* Documents */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-6">📂 Documents</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {documents.map((doc) => {
            const fileUrl = doc.file?.startsWith("http")
              ? doc.file
              : doc.file
                ? `/uploads/${doc.file}`
                : "";

            return (
              <div
                key={doc.title}
                className="border rounded-xl p-5 hover:shadow-lg transition"
              >
                <div className="text-5xl mb-4">{doc.icon}</div>
                <h3 className="font-semibold mb-2">{doc.title}</h3>

                {fileUrl ? (
                  <div className="flex gap-3 mt-4">
                    <a
                      href={fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                    >
                      👁 View
                    </a>

                    <a
                      href={fileUrl}
                      download
                      className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                    >
                      ⬇ Download
                    </a>
                  </div>
                ) : (
                  <p className="text-red-500">Not Uploaded</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-8">📜 Tenant Timeline</h2>

        <div className="relative border-l-4 border-orange-400 ml-4 space-y-10">
          {/* Tenant Created */}
          <div className="relative pl-8">
            <div className="absolute -left-4 w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center">
              👤
            </div>

            <h3 className="font-bold text-lg">Tenant Registered</h3>

            <p className="text-gray-500">
              {new Date(tenant.createdAt).toLocaleDateString()}
            </p>
          </div>

          {/* Allocation */}
          {allocation && (
            <div className="relative pl-8">
              <div className="absolute -left-4 w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center">
                🔑
              </div>

              <h3 className="font-bold text-lg">Property Allocated</h3>

              <p className="text-gray-500">
                {new Date(allocation.keyHandoverDate).toLocaleDateString()}
              </p>
            </div>
          )}

          {/* Rent */}
          {allocation && (
            <div className="relative pl-8">
              <div className="absolute -left-4 w-8 h-8 rounded-full bg-yellow-500 text-white flex items-center justify-center">
                💰
              </div>

              <h3 className="font-bold text-lg">Rent Started</h3>

              <p className="text-gray-500">₹ {allocation.rentAmount} / Month</p>
            </div>
          )}

          {/* Status */}
          <div className="relative pl-8">
            <div
              className={`absolute -left-4 w-8 h-8 rounded-full text-white flex items-center justify-center
          ${allocation?.status === "Active" ? "bg-green-600" : "bg-red-500"}`}
            >
              🏠
            </div>

            <h3 className="font-bold text-lg">Current Status</h3>

            <p className="text-gray-500">
              {displayStatus}
              {vacatedDate
                ? ` (Vacated ${new Date(vacatedDate).toLocaleDateString("en-GB")})`
                : ""}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantProfile;

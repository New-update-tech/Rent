import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Pencil, Trash2, Printer, Download } from "lucide-react";
import {
  getBusinessTenantById,
  deleteBusinessTenant,
} from "../../../services/businessTenantService";
import { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { downloadBusinessTenantPDF } from "../../../utils/businessTenantPdf";
import RenewLeaseDialog from "../../../components/commercial/BusinessTenant/RenewLeaseDialog";
import useApi from "../../../hook/useApi";

const BusinessTenantProfile = () => {
  const api = useApi();
  const { id } = useParams();
  const navigate = useNavigate();
  const [tenant, setTenant] = useState(null);
  const [showRenewDialog, setShowRenewDialog] = useState(false);
  const [leaseHistory, setLeaseHistory] = useState([]);
  const printRef = useRef();

  useEffect(() => {
    fetchTenant();
    fetchLeaseHistory();
  }, []);

  const fetchTenant = async () => {
    try {
      const { data } = await getBusinessTenantById(id);

      setTenant(data.tenant);
    } catch (error) {
      console.log(error);
    }
  };

  if (!tenant) {
    return <div className="p-10 text-center">Loading...</div>;
  }

  const fetchLeaseHistory = async () => {
    try {
      const { data } = await getLeaseHistory(id);

      setLeaseHistory(data.history);
    } catch (error) {
      console.log(error);
    }
  };

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this Business Tenant?",
    );

    if (!confirmDelete) return;

    try {
      const { data } = await deleteBusinessTenant(id);

      if (data.success) {
        toast.success("Business Tenant Deleted");

        navigate("/business-tenant");
      }
    } catch (error) {
      console.log(error);

      toast.error("Delete Failed");
    }
  };

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${tenant.companyName}-BusinessTenant`,
  });

  const handleDownloadPDF = () => {
    downloadBusinessTenantPDF(tenant);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-orange-600">
            Business Tenant Profile
          </h1>

          <p className="text-gray-500">Complete company information</p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => navigate(`/business-tenant/edit/${tenant._id}`)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            <Pencil size={18} />
            Edit
          </button>

          <button
            onClick={handleDelete}
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg"
          >
            <Trash2 size={18} />
            Delete
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            <Printer size={18} />
            Print
          </button>

          <button
            onClick={handleDownloadPDF}
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
          >
            <FileDown size={18} />
            PDF
          </button>
          <button
            onClick={() => setShowRenewDialog(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
          >
            🔄 Renew Lease
          </button>
        </div>
      </div>

      <div ref={printRef} className="bg-white rounded-xl shadow p-6">
        <h2 className="text-2xl font-bold text-orange-600 mb-5">
          🏢 Company Information
        </h2>

        <div className="grid md:grid-cols-2 gap-5">
          <p>
            <strong>Company:</strong> {tenant.companyName}
          </p>

          <p>
            <strong>Business Type:</strong>
            {tenant.businessType}
          </p>

          <p>
            <strong>Industry:</strong>
            {tenant.industry}
          </p>

          <p>
            <strong>GST:</strong>
            {tenant.gstNumber}
          </p>

          <p>
            <strong>PAN:</strong>
            {tenant.panNumber}
          </p>

          <p>
            <strong>CIN:</strong>
            {tenant.cinNumber}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow p-6 mt-6">
          <h2 className="text-2xl font-bold text-orange-600 mb-5">
            📍 Registered Address
          </h2>

          <div className="space-y-3">
            <p>{tenant.address}</p>

            <p>
              {tenant.city},{tenant.district},{tenant.state}
            </p>

            <p>Pincode : {tenant.pincode}</p>

            <p>Landmark : {tenant.landmark}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6 mt-6">
          <h2 className="text-2xl font-bold text-orange-600 mb-5">
            👤 Primary Contact
          </h2>

          <div className="grid md:grid-cols-2 gap-5">
            <p>
              <strong>Name:</strong>
              {tenant.contactPersonName}
            </p>

            <p>
              <strong>Designation:</strong>

              {tenant.designation}
            </p>

            <p>
              <strong>Phone:</strong>

              {tenant.mobile}
            </p>

            <p>
              <strong>Email:</strong>

              {tenant.email}
            </p>

            <p>
              <strong>ID Type:</strong>

              {tenant.idProofType}
            </p>

            <p>
              <strong>ID Number:</strong>

              {tenant.idProofNumber}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6 mt-6">
          <h2 className="text-2xl font-bold text-orange-600 mb-5">
            📄 Lease Information
          </h2>

          <div className="grid md:grid-cols-2 gap-5">
            <p>
              <strong>Allocated Property:</strong>{" "}
              {tenant.propertyId?.propertyName || "Not Assigned"}
            </p>

            <p>
              <strong>Monthly Rent:</strong> ₹
              {tenant.monthlyRent?.toLocaleString()}
            </p>

            <p>
              <strong>Security Deposit:</strong> ₹
              {tenant.securityDeposit?.toLocaleString()}
            </p>

            <p>
              <strong>Rent Due Day:</strong> Every {tenant.rentDueDay}
            </p>

            <p>
              <strong>Lease Start:</strong>{" "}
              {tenant.leaseStartDate
                ? new Date(tenant.leaseStartDate).toLocaleDateString()
                : "-"}
            </p>

            <p>
              <strong>Lease End:</strong>{" "}
              {tenant.leaseEndDate
                ? new Date(tenant.leaseEndDate).toLocaleDateString()
                : "-"}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              <span
                className={`px-3 py-1 rounded-full text-white text-sm ${
                  tenant.leaseStatus === "Active"
                    ? "bg-green-600"
                    : tenant.leaseStatus === "Expired"
                      ? "bg-red-600"
                      : "bg-yellow-600"
                }`}
              >
                {tenant.leaseStatus}
              </span>
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6 mt-6">
          <h2 className="text-2xl font-bold text-orange-600 mb-5">
            📜 Lease History
          </h2>

          {leaseHistory.length === 0 ? (
            <p className="text-gray-500">No previous lease renewals.</p>
          ) : (
            <div className="space-y-4">
              {leaseHistory.map((lease) => (
                <div key={lease._id} className="border rounded-lg p-4">
                  <div className="flex justify-between">
                    <span className="font-semibold">
                      {lease.propertyId?.propertyName}
                    </span>

                    <span className="text-green-600 font-medium">
                      ₹{lease.monthlyRent}
                    </span>
                  </div>

                  <p>
                    <strong>Start:</strong>{" "}
                    {new Date(lease.leaseStartDate).toLocaleDateString()}
                  </p>

                  <p>
                    <strong>End:</strong>{" "}
                    {new Date(lease.leaseEndDate).toLocaleDateString()}
                  </p>

                  <p>
                    <strong>Deposit:</strong> ₹{lease.securityDeposit}
                  </p>

                  <p>
                    <strong>Due Day:</strong> {lease.rentDueDay}
                  </p>

                  {lease.notes && (
                    <p>
                      <strong>Notes:</strong> {lease.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow p-6 mt-6">
          <h2 className="text-2xl font-bold text-orange-600 mb-6">
            📂 Company Documents
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">GST Certificate</h3>

              {tenant.gstCertificate ? (
                <a
                  href={`https://rentapp-api-vxdq.onrender.com${tenant.gstCertificate}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline"
                >
                  View GST Certificate
                </a>
              ) : (
                <p className="text-gray-500">Not Uploaded</p>
              )}
            </div>
            <div>
              <h3 className="font-semibold mb-2">PAN Document</h3>

              {tenant.panDocument ? (
                <a
                  href={`https://rentapp-api-vxdq.onrender.com${tenant.panDocument}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline"
                >
                  View PAN Document
                </a>
              ) : (
                <p className="text-gray-500">Not Uploaded</p>
              )}
            </div>
            <div>
              <h3 className="font-semibold mb-2">Incorporation Certificate</h3>

              {tenant.incorporationCertificate ? (
                <a
                  href={`https://rentapp-api-vxdq.onrender.com${tenant.incorporationCertificate}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline"
                >
                  View Certificate
                </a>
              ) : (
                <p className="text-gray-500">Not Uploaded</p>
              )}
            </div>
            <div>
              <h3 className="font-semibold mb-2">Trade License</h3>

              {tenant.tradeLicense ? (
                <a
                  href={`https://rentapp-api-vxdq.onrender.com${tenant.tradeLicense}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline"
                >
                  View Trade License
                </a>
              ) : (
                <p className="text-gray-500">Not Uploaded</p>
              )}
            </div>
            <div>
              <h3 className="font-semibold mb-2">ID Proof</h3>

              {tenant.idProofDocument ? (
                <a
                  href={`https://rentapp-api-vxdq.onrender.com${tenant.idProofDocument}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline"
                >
                  View ID Proof
                </a>
              ) : (
                <p className="text-gray-500">Not Uploaded</p>
              )}
            </div>
            <div>
              <h3 className="font-semibold mb-2">Company Logo</h3>

              {tenant.companyLogo ? (
                <img
                  src={`https://rentapp-api-vxdq.onrender.com${tenant.companyLogo}`}
                  alt="Company Logo"
                  className="w-40 h-40 object-cover rounded-lg border"
                />
              ) : (
                <p className="text-gray-500">No Logo Uploaded</p>
              )}
            </div>
          </div>
        </div>
        <RenewLeaseDialog />
      </div>

      {showRenewDialog && (
        <RenewLeaseDialog
          tenant={tenant}
          onClose={() => setShowRenewDialog(false)}
          onSuccess={() => {
            fetchTenant();
            fetchLeaseHistory();
          }}
        />
      )}
    </div>
  );
};

export default BusinessTenantProfile;

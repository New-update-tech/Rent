import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";

import PageHeader from "../../../components/common/PageHeader";
import DocumentRow from "./DocumentRow";
import KYCStatusBadge from "./KYCStatusBadge";

import {
  getKYCById,
  verifyKYC,
  rejectKYC,
} from "../../../services/commercialKYCService";

const ViewKYC = () => {
  const { id } = useParams();
  console.log("Route ID:", id);

  const [tenant, setTenant] = useState(null);
  const [reason, setReason] = useState("");

  const fetchTenant = async () => {
    console.log("Calling API with ID:", id);
    try {
      const { data } = await getKYCById(id);

      if (data.success) {
        setTenant(data.tenant);
      }
    } catch (error) {
      console.log(error);
      toast.error("Unable to load KYC");
    }
  };

  useEffect(() => {
    fetchTenant();
  }, [id]);

  const handleVerify = async () => {
    try {
      const { data } = await verifyKYC(id, {
        verifiedBy: "Admin",
      });

      if (data.success) {
        toast.success(data.message);
        fetchTenant();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Verification Failed");
    }
  };

  const handleReject = async () => {
    try {
      const { data } = await rejectKYC(id, {
        reason,
      });

      if (data.success) {
        toast.success(data.message);
        fetchTenant();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Reject Failed");
    }
  };

  if (!tenant) return null;

  return (
    <div className="p-6">
      <PageHeader
        title="Business KYC"
        subtitle="Verify Company Documents"
        breadcrumbItems={[
          {
            label: "KYC Verification",
            path: "/commercial/kyc",
          },
          {
            label: tenant.companyName,
          },
        ]}
      ></PageHeader>

      {/* ----------------Company Information--------------- */}
      <div className="bg-white rounded-xl shadow mt-6 p-6">
        <h2 className="text-xl font-semibold mb-5">Company Information</h2>

        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <p className="text-gray-500">Company Name</p>

            <p className="font-medium">{tenant.companyName}</p>
          </div>

          <div>
            <p className="text-gray-500">Business Type</p>

            <p>{tenant.businessType}</p>
          </div>

          <div>
            <p className="text-gray-500">Industry</p>

            <p>{tenant.industry}</p>
          </div>

          <div>
            <p className="text-gray-500">Contact Person</p>

            <p>{tenant.contactPersonName}</p>
          </div>

          <div>
            <p className="text-gray-500">Mobile</p>

            <p>{tenant.mobile}</p>
          </div>

          <div>
            <p className="text-gray-500">Email</p>

            <p>{tenant.email}</p>
          </div>

          <div>
            <p className="text-gray-500">GST Number</p>

            <p>{tenant.gstNumber}</p>
          </div>

          <div>
            <p className="text-gray-500">PAN Number</p>

            <p>{tenant.panNumber}</p>
          </div>
        </div>
      </div>

      {/* ----------------KYC status--------------- */}
      <div className="bg-white rounded-xl shadow mt-6 p-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Verification Status</h2>

          <KYCStatusBadge status={tenant.kycStatus} />
        </div>
      </div>

      {/* ----------------Documents card--------------- */}
      <div className="bg-white rounded-xl shadow mt-6 p-6">
        <h2 className="text-xl font-semibold mb-6">Uploaded Documents</h2>

        <div className="space-y-4">
          <DocumentRow title="GST Certificate" file={tenant.gstCertificate} />

          <DocumentRow title="PAN Document" file={tenant.panDocument} />

          <DocumentRow title="Trade License" file={tenant.tradeLicense} />

          <DocumentRow
            title="Incorporation Certificate"
            file={tenant.incorporationCertificate}
          />

          <DocumentRow title="ID Proof" file={tenant.idProofDocument} />

          <DocumentRow title="Company Logo" file={tenant.companyLogo} />
        </div>
      </div>

      {/* ----------------Action card--------------- */}
      <div className="bg-white rounded-xl shadow mt-6 p-6">
        <h2 className="text-xl font-semibold mb-5">Verification Action</h2>

        <textarea
          rows={4}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for rejection..."
          className="border rounded-lg w-full p-3"
        />

        <div className="flex gap-4 mt-6">
          <button
            onClick={handleVerify}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg"
          >
            ✅ Verify
          </button>

          <button
            onClick={handleReject}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg"
          >
            ❌ Reject
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewKYC;

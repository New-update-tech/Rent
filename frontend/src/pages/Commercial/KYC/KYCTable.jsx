import { useNavigate } from "react-router-dom";
import KYCStatusBadge from "./KYCStatusBadge";

const KYCTable = ({ tenants }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl shadow overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-3">Company</th>

            <th className="p-3">GST</th>

            <th className="p-3">PAN</th>

            <th className="p-3">Trade License</th>

            <th className="p-3">Status</th>

            <th className="p-3">Action</th>
          </tr>
        </thead>

        <tbody>
          {tenants.map((tenant) => (
            <tr key={tenant._id} className="border-t hover:bg-gray-50">
              <td className="p-3">{tenant.companyName}</td>

              <td className="p-3 text-center">
                {tenant.gstCertificate ? "✅" : "❌"}
              </td>

              <td className="p-3 text-center">
                {tenant.panDocument ? "✅" : "❌"}
              </td>

              <td className="p-3 text-center">
                {tenant.tradeLicense ? "✅" : "❌"}
              </td>

              <td className="p-3">
                <KYCStatusBadge status={tenant.kycStatus} />
              </td>

              <td className="p-3">
                <button
                  onClick={() => {
                    console.log("Tenant object:", tenant);
                    console.log("Tenant _id:", tenant._id);
                    console.log("Going to:", `/commercial/kyc/${tenant._id}`);

                    navigate(`/commercial/kyc/${tenant._id}`);
                  }}
                  className="bg-blue-600 text-white px-3 py-1 rounded-lg"
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default KYCTable;

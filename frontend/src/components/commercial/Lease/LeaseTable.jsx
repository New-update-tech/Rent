import LeaseStatusBadge from "./LeaseStatusBadge";
const LeaseTable = ({ leases }) => {
  return (
    <div className="bg-white rounded-xl shadow overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-3">Lease No</th>

            <th className="p-3">Company</th>

            <th className="p-3">Property</th>

            <th className="p-3">Start</th>

            <th className="p-3">End</th>

            <th className="p-3">Status</th>

            <th className="p-3">Actions</th>
          </tr>
        </thead>

        <tbody>
          {leases.map((lease) => (
            <tr key={lease._id} className="border-t">
              <td className="p-3">{lease.leaseNumber}</td>

              <td className="p-3">{lease.tenantId?.companyName}</td>

              <td className="p-3">{lease.propertyId?.propertyName}</td>

              <td className="p-3">
                {new Date(lease.leaseStartDate).toLocaleDateString()}
              </td>

              <td className="p-3">
                {new Date(lease.leaseEndDate).toLocaleDateString()}
              </td>

              <td className="p-3">
                <LeaseStatusBadge status={lease.status} />
              </td>

              <td className="p-3 space-x-2">
                <button>👁</button>

                <button>✏</button>

                <button>🗑</button>

                <button
                  onClick={() => generateLeasePdf(lease)}
                  className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                >
                  PDF
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeaseTable;

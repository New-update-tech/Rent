import React from "react";

const OverdueCompanies = ({ companies }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mt-8">
      <h2 className="text-2xl font-bold text-red-600 mb-5">
        ⚠️ Overdue Companies
      </h2>

      {companies.length === 0 ? (
        <div className="text-center text-green-600 py-8 font-semibold">
          🎉 No overdue companies
        </div>
      ) : (
        <div className="space-y-4">
          {companies.map((payment) => (
            <div
              key={payment._id}
              className="border rounded-lg p-4 flex justify-between items-center hover:bg-red-50"
            >
              <div>
                <h3 className="font-bold text-lg">
                  {payment.companyId?.companyName}
                </h3>

                <p className="text-gray-500">
                  🏢 {payment.propertyId?.propertyName}
                </p>

                <p className="text-gray-500">
                  📅 Due Day: {payment.rentDueDay || "-"}
                </p>
              </div>

              <div className="text-right">
                <p className="text-red-600 font-bold text-lg">
                  ₹{payment.balanceAmount?.toLocaleString()}
                </p>

                <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm">
                  {payment.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OverdueCompanies;

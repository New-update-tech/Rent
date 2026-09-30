import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import PageHeader from "../../../components/common/PageHeader";
import { getCommercialPaymentHistory } from "../../../services/commercialRentPaymentService";

const CommercialPaymentHistory = () => {
  const { id } = useParams();

  const [payments, setPayments] = useState([]);

  const fetchHistory = async () => {
    try {
      const { data } = await getCommercialPaymentHistory(id);

      if (data.success) {
        setPayments(data.payments);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="p-6">
      <PageHeader
        title="Payment History"
        subtitle="Commercial payment history"
      />

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Month</th>

              <th className="p-3">Company</th>

              <th className="p-3">Property</th>

              <th className="p-3">Paid</th>

              <th className="p-3">Balance</th>

              <th className="p-3">Method</th>

              <th className="p-3">Status</th>

              <th className="p-3">Date</th>
            </tr>
          </thead>

          <tbody>
            {payments.map((payment) => (
              <tr key={payment._id} className="border-t">
                <td className="p-3">
                  {payment.month}/{payment.year}
                </td>

                <td className="p-3">{payment.companyName}</td>

                <td className="p-3">{payment.propertyId?.propertyName}</td>

                <td className="p-3">₹ {payment.paidAmount}</td>

                <td className="p-3">₹ {payment.balanceAmount}</td>

                <td className="p-3">{payment.paymentMethod}</td>

                <td className="p-3">{payment.status}</td>

                <td className="p-3">
                  {payment.paymentDate
                    ? new Date(payment.paymentDate).toLocaleDateString()
                    : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CommercialPaymentHistory;

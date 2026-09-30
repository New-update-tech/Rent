import React, { useEffect, useState } from "react";
import PageHeader from "../../../components/common/PageHeader";
import CommercialPaymentTable from "../../../components/commercial/CommercialRentPayment/CommercialPaymentTable";
import CommercialPaymentDialog from "../../../components/commercial/CommercialRentPayment/CommercialPaymentDialog";
import {
  receiveCommercialRent,
  getCommercialRentPayments,
} from "../../../services/commercialRentPaymentService";
import toast from "react-hot-toast";

const CommercialRentPaymentList = () => {
  const [payments, setPayments] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [open, setOpen] = useState(false);
  const [receiptPayment, setReceiptPayment] = useState(null);

  const fetchPayments = async () => {
    try {
      const { data } = await getCommercialRentPayments();

      setPayments(data.payments);
    } catch (error) {
      console.log(error);
    }
  };

  const handleCollect = (payment) => {
    setSelectedPayment(payment);
    setOpen(true);
  };

  const handleSave = async (paymentData) => {
    try {
      const { data } = await receiveCommercialRent(
        selectedPayment._id,
        paymentData,
      );
      if (data.success) {
        toast.success("Payment Received Successfully 🎉");

        setOpen(false);

        fetchPayments();
      }
    } catch (error) {
      console.log(error);

      toast.error(error.response?.data?.message || "Payment Failed");
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  return (
    <div className="p-6">
      <PageHeader
        title="Commercial Rent Payments"
        subtitle="Manage monthly commercial rent payments"
        breadcrumbItems={[
          { label: "Commercial", path: "/dashboard" },
          { label: "Rent Payments" },
        ]}
      />

      <CommercialPaymentTable
        payments={payments}
        onCollect={handleCollect}
        onReceipt={setReceiptPayment}
      />

      {receiptPayment && (
        <CommercialReceiptDialog
          payment={receiptPayment}
          onClose={() => setReceiptPayment(null)}
        />
      )}

      <h2 className="text-2xl font-bold">Commercial Rent Payment Module</h2>

      <p className="text-gray-500 mt-2">
        Monthly payment records will appear here.
      </p>

      {selectedPayment && (
        <CommercialPaymentDialog
          payment={selectedPayment}
          open={open}
          onClose={() => {
            setOpen(false);
            setSelectedPayment(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default CommercialRentPaymentList;

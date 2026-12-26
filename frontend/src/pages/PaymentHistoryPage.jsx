import React from "react";
import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";
import PaymentHistoryTable from "../components/payment-history/PaymentHistoryTable";

const PaymentHistoryPage = () => {
  return (
    <div className="flex min-h-screen bg-[#F3F2F9]">
      <Sidebar />

      <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col ml-0 md:ml-64">
        <Header title="Payment History" showBack={true} />

        <div className="p-3 sm:p-5">
          <PaymentHistoryTable />
        </div>
      </div>
    </div>
  );
};

export default PaymentHistoryPage;

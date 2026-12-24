import React from "react";
import Header from "../components/dashboard/Header";
import Sidebar from "../components/dashboard/Sidebar";

import SummaryCards from "../components/rent-payment/SummaryCards";
import PaymentFilter from "../components/rent-payment/PaymentFilter";
import PaymentTable from "../components/rent-payment/PaymentTable";

const RentPaymentPage = () => {
  return (
    <div className="flex h-screen bg-[#F3F2F9]">
      <Sidebar />

      <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col ml-64">
        <Header title="Rent Payment Status" showBack={true} />

        <div className="space-y-6 p-6">
          <PaymentFilter />

          <PaymentTable />
        </div>
      </div>
    </div>
  );
};

export default RentPaymentPage;

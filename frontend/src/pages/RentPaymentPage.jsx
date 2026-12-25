import React, { useState } from "react";
import Header from "../components/dashboard/Header";
import Sidebar from "../components/dashboard/Sidebar";

import PaymentFilter from "../components/rent-payment/PaymentFilter";
import PaymentTable from "../components/rent-payment/PaymentTable";

const RentPaymentPage = () => {
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("");
  const [status, setStatus] = useState("");
  const [monthOptions, setMonthOptions] = useState([]);

  return (
    <div className="flex h-screen bg-[#F3F2F9]">
      <Sidebar />

      <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col ml-0 md:ml-64">
        <Header title="Rent Payment Status" showBack={true} />

        <div className="space-y-6 p-6">
          <PaymentFilter
            search={search}
            setSearch={setSearch}
            month={month}
            setMonth={setMonth}
            status={status}
            setStatus={setStatus}
            monthOptions={monthOptions}
          />

          <PaymentTable
            search={search}
            month={month}
            status={status}
            onMonthOptionsChange={setMonthOptions}
          />
        </div>
      </div>
    </div>
  );
};

export default RentPaymentPage;

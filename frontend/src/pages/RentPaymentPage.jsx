import React, { useState } from "react";
import Header from "../components/dashboard/Header";
import Sidebar from "../components/dashboard/Sidebar";

import PaymentFilter from "../components/rent-payment/PaymentFilter";
import PaymentTable from "../components/rent-payment/PaymentTable";
import MonthlyRentSummary from "../components/rent-payment/MonthlyRentSummary";

const RentPaymentPage = () => {
  const [activeTab, setActiveTab] = useState("current");
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("");
  const [status, setStatus] = useState("");
  const [monthOptions, setMonthOptions] = useState([]);

  return (
    <div className="flex min-h-screen bg-[#F3F2F9]">
      <Sidebar />

      <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col ml-0 md:ml-64">
        <Header title="Rent Payment Status" showBack={true} />

        <div className="space-y-4 sm:space-y-6 p-3 sm:p-6">
          {/* Tabs */}
          <div className="bg-white rounded-2xl shadow-sm p-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("current")}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-sm font-semibold transition ${
                activeTab === "current"
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Current Month Rent
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("summary")}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-sm font-semibold transition ${
                activeTab === "summary"
                  ? "bg-indigo-600 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Monthly Rent Summary & Export
            </button>
          </div>

          {activeTab === "current" ? (
            <>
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
            </>
          ) : (
            <MonthlyRentSummary />
          )}
        </div>
      </div>
    </div>
  );
};

export default RentPaymentPage;

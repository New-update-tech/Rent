import { Route, Routes } from "react-router-dom";
import {
  SignedIn,
  SignedOut,
  RedirectToSignIn,
  SignUp,
  SignIn,
  UserButton,
} from "@clerk/clerk-react";

import Onboardings from "./pages/Onboardings";
// import Login from "./pages/Login";
// import SignUpPage from "./pages/SignupPage";
import Dashboard from "./pages/Dashboard";
import TopBar from "./components/dashboard/TopBar";
import Sidebar from "./components/dashboard/Sidebar";
import Header from "./components/dashboard/Header";
import VerifyOtpPage from "./pages/VerifyOtpPage";
import TenantDetails from "./pages/TenantDetailsPage";
import AddTenant from "./components/tenant-details/AddTenant";
//import AddHouseDetails from "./components/tenant-details/AddHouseDetails";
import AgreementDetails from "./components/tenant-details/AgreementDetails";

import KeyHandoverPage from "./pages/KeyHandoverPage";
import NewAllocation from "./components/keyhandover/NewAllocation";
import HouseList from "./components/keyhandover/HouseList";
import SendOffKeyPage from "./pages/SendOffKeyPage";
import House360Page from "./pages/House360Page";
import ManageProperty from "./pages/ManageProperty";
import HouseListTable from "./components/house-details/HouseListTable";
import AddHouseDetails from "./components/house-details/AddHouseDetails";
import TenantList from "./components/tenant-details/TenantList";
import AllocationList from "./pages/AllocationList";
import ExpenseList from "./components/manage-property/ExpenseList";
import TotalRefund from "./pages/TotalRefund";
import { Toaster } from "react-hot-toast";
// import AddBusinessTenant from "./components/commercial/AddBusinessTenant";
import AddGuest from "./components/hotel/AddGuest";
import TenantSummaryPage from "./pages/TenantSummaryPage";
import TenantProfilePage from "./pages/TenantProfilePage";
import RentPaymentPage from "./pages/RentPaymentPage";
import PaymentHistoryPage from "./pages/PaymentHistoryPage";
import PropertyList from "./components/commercial/Property/PropertyList";
import AddProperty from "./pages/Commercial/Property/AddProperty";
import BusinessTenantList from "./pages/Commercial/BusinessTenant/BusinessTenantList";
import AddBusinessTenants from "./pages/Commercial/BusinessTenant/AddBusinessTenants";
import BusinessTenantProfile from "./pages/Commercial/BusinessTenant/BusinessTenantProfile";
import EditBusinessTenant from "./pages/Commercial/BusinessTenant/EditBusinessTenant";
import CommercialRentPaymentList from "./pages/Commercial/CommercialRentPayment/CommercialRentPaymentList";
import CommercialPaymentHistory from "./pages/Commercial/CommercialPaymentHistory";
import LeaseList from "./pages/Commercial/Lease/LeaseList";
import AddLease from "./pages/Commercial/Lease/AddLease";
import LeaseDetails from "./pages/Commercial/Lease/LeaseDetails";
import EditLease from "./pages/Commercial/Lease/EditLease";
import CommercialKYCList from "./pages/Commercial/KYC/CommercialKYCList";
import ViewKYC from "./pages/Commercial/KYC/ViewKYC";
import BusinessReport from "./pages/Commercial/Report/BusinessReport";
import MaintenanceList from "./pages/Commercial/Maintenance/MaintenanceList";
import CommercialDashboard from "./pages/Commercial/dashboard/CommercialDashboard";
import AddMaintenance from "./components/commercial/Maintenance/AddMaintenance";
import EditMaintenance from "./pages/Commercial/Maintenance/EditMaintenance";
import ViewMaintenance from "./pages/Commercial/Maintenance/ViewMaintenance";
import RoomDetails from "./components/hotel/RoomDetails";
import CheckIn from "./components/hotel/CheckIn";
import CheckOut from "./components/hotel/CheckOut";
import Billing from "./components/hotel/Billing";
import Housekeeping from "./components/hotel/Housekeeping";
import HotelDashboard from "./components/hotel/HotelDashboard";
import Dashboard360 from "./pages/Dashboard360";

const App = () => {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route
          path="/"
          element={
            <>
              <SignedIn>
                <Dashboard360 />
              </SignedIn>
              <SignedOut>
                <Onboardings />
              </SignedOut>
            </>
          }
        />

        {/* <Route path="/signup" element={<SignUpPage />} /> */}
        <Route
          path="/sign-in/*"
          element={
            <div className="min-h-screen flex items-center justify-center bg-[#1e3c42]">
              <SignIn
                routing="path"
                path="/sign-in"
                forceRedirectUrl="/"
              />
            </div>
          }
        />
        <Route
          path="/sign-up/*"
          element={
            <div className="min-h-screen flex items-center justify-center bg-[#1e3c42]">
              <SignUp
                routing="path"
                path="/sign-up"
                forceRedirectUrl="/"
              />
            </div>
          }
        />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/tenant-details" element={<TenantDetails />} />
        <Route path="/add-tenant" element={<AddTenant />} />
        <Route path="/home-details" element={<AddHouseDetails />} />

        <Route path="/agreement-details" element={<AgreementDetails />} />

        <Route path="/welcomekey-handover" element={<KeyHandoverPage />} />
        <Route path="/new-allocation" element={<NewAllocation />} />
        <Route path="/house-list" element={<HouseList />} />
        <Route path="/sendoff-key" element={<SendOffKeyPage />} />
        <Route path="/house360" element={<House360Page />} />
        <Route path="/manage-property" element={<ManageProperty />} />
        <Route path="/add-house" element={<AddHouseDetails />} />
        <Route path="/house-list-table" element={<HouseListTable />} />
        <Route path="/tenant-list" element={<TenantList />} />
        <Route path="/allocations" element={<AllocationList />} />
        <Route
          path="/expense-list"
          element={
            <div className="flex min-h-screen bg-[#F3F2F9]">
              <Sidebar />
              <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col ml-0 md:ml-64">
                <Header title="Maintenance Expense" showBack={true} />
                <div className="p-6">
                  <ExpenseList />
                </div>
              </div>
            </div>
          }
        />
        <Route path="/total-refund" element={<TotalRefund />} />
        <Route path="/business-tenant" element={<BusinessTenantList />} />

        <Route path="/guest-details" element={<AddGuest />} />
        <Route path="/tenant-summary" element={<TenantSummaryPage />} />
        <Route path="/tenant-summary/:id" element={<TenantProfilePage />} />
        <Route path="/rent-payment" element={<RentPaymentPage />} />
        <Route path="/payment-history" element={<PaymentHistoryPage />} />
        <Route path="/commercial-property" element={<PropertyList />} />
        <Route path="/commercial-property/add" element={<AddProperty />} />
        <Route
          path="/commercial/business-tenant"
          element={<BusinessTenantList />}
        />

        <Route
          path="/commercial/business-tenant/add"
          element={<AddBusinessTenants />}
        />
        <Route
          path="/commercial/business-tenant/:id"
          element={<BusinessTenantProfile />}
        />
        <Route
          path="/commercial/business-tenant/edit/:id"
          element={<EditBusinessTenant />}
        />
        <Route
          path="/commercial/rent-payment"
          element={<CommercialRentPaymentList />}
        />
        <Route
          path="/commercial/payment-history"
          element={<CommercialPaymentHistory />}
        />
        <Route path="/commercial/lease" element={<LeaseList />} />

        <Route path="/commercial/lease/add" element={<AddLease />} />

        <Route path="/commercial/lease/:id" element={<LeaseDetails />} />

        <Route path="/commercial/lease/edit/:id" element={<EditLease />} />

        <Route
          path="/commercial/payment-history/:id"
          element={<CommercialPaymentHistory />}
        />
        <Route path="/commercial/kyc" element={<CommercialKYCList />} />

        <Route path="/commercial/kyc/:id" element={<ViewKYC />} />
        <Route
          path="/commercial/dashboard"
          element={<CommercialDashboard />}
        />
        <Route path="/commercial/report" element={<BusinessReport />} />
        <Route path="/commercial/maintenance" element={<MaintenanceList />} />

        <Route
          path="/commercial/maintenance/add"
          element={<AddMaintenance />}
        />

        <Route
          path="/commercial/maintenance/edit/:id"
          element={<EditMaintenance />}
        />
        <Route
          path="/commercial/maintenance/edit/:id"
          element={<EditMaintenance />}
        />
        <Route
          path="/commercial/maintenance/view/:id"
          element={<ViewMaintenance />}
        />
        <Route path="/hotel/rooms" element={<RoomDetails />} />
        <Route path="/hotel/check-in" element={<CheckIn />} />
        <Route path="/hotel/check-out" element={<CheckOut />} />
        <Route path="/hotel/billing" element={<Billing />} />
        <Route path="/hotel/housekeeping" element={<Housekeeping />} />
        <Route path="/hotel/dashboard" element={<HotelDashboard />} />
        <Route path="/dashboard-360" element={<Dashboard360 />} />

        {/* 🔐 Protected Dashboard */}
        {/* <Route path="/dashboard" element={<Dashboard />} /> */}
        <Route
          path="/dashboard"
          element={
            <>
              <SignedIn>
                <Dashboard />
              </SignedIn>

              <SignedOut>
                <RedirectToSignIn />
              </SignedOut>
            </>
          }
        />

        <Route path="/top" element={<TopBar />} />
      </Routes>
    </>
  );
};

export default App;

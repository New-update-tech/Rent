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
import VerifyOtpPage from "./pages/VerifyOtpPage";
import TenantDetails from "./pages/TenantDetailsPage";
import AddTenant from "./components/tenant-details/AddTenant";
//import AddHouseDetails from "./components/tenant-details/AddHouseDetails";
import AgreementDetails from "./components/tenant-details/AgreementDetails";
import TenantSummery from "./components/tenant-details/TenantSummery";
import KeyHandoverPage from "./pages/KeyHandoverPage";
import NewAllocation from "./components/keyhandover/NewAllocation";
import HouseList from "./components/keyhandover/HouseList";
import SendOffKeyPage from "./pages/SendOffKeyPage";
import House360Page from "./pages/House360Page";
import ManageProperty from "./pages/ManageProperty";
import HouseListTable from "./components/house-details/HouseListTable";
import AddHouseDetails from "./components/house-details/AddHouseDetails";
import TenantList from "./components/tenant-details/TenantList";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Onboardings />} />
      {/* <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUpPage />} /> */}
      <Route
        path="/sign-in/*"
        element={
          <div className="min-h-screen flex items-center justify-center bg-[#1e3c42]">
            <SignIn routing="path" path="/sign-in" />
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
              forceRedirectUrl="/dashboard"
            />
          </div>
        }
      />
      <Route path="/verify-otp" element={<VerifyOtpPage />} />
      <Route path="/tenant-details" element={<TenantDetails />} />
      <Route path="/add-tenant" element={<AddTenant />} />
      <Route path="/home-details" element={<AddHouseDetails />} />

      <Route path="/agreement-details" element={<AgreementDetails />} />
      <Route path="/tenant-summary" element={<TenantSummery />} />
      <Route path="/welcomekey-handover" element={<KeyHandoverPage />} />
      <Route path="/new-allocation" element={<NewAllocation />} />
      <Route path="/house-list" element={<HouseList />} />
      <Route path="/sendoff-key" element={<SendOffKeyPage />} />
      <Route path="/house360" element={<House360Page />} />
      <Route path="/manage-property" element={<ManageProperty />} />
      <Route path="/add-house" element={<AddHouseDetails />} />
      <Route path="/house-list-table" element={<HouseListTable />} />
      <Route path="/tenant-list" element={<TenantList />} />

      {/* 🔐 Protected Dashboard */}
      <Route
        path="/dashboard"
        element={
          <SignedIn>
            <Dashboard />
          </SignedIn>
        }
      />

      <Route path="/top" element={<TopBar />} />
    </Routes>
  );
};

export default App;

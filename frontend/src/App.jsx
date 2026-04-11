import { Router, Routes, Route } from "react-router-dom";
import Onboardings from "./pages/Onboardings";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";

const App = () => {
  // const seen = localStorage.getItem("seenOnboarding");
  // const isLoggedIn = localStorage.getItem("token");
  return (
    <Routes>
      {/* no router - beacuse i am using browser router in main.jsx */}
      {/* Onboarding */}
      {/* <Route path="/" element={seen ? <Login /> : <Onboarding />} /> */}
      <Route path="/" element={<Onboardings />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
    </Routes>
  );
};

export default App;

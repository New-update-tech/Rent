import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSignIn } from "@clerk/clerk-react";

const Login = () => {
  const navigate = useNavigate();
  const { signIn } = useSignIn();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (!signIn) return null;

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      // Step 1: Email + Password
      const result = await signIn.create({
        identifier: email,
        password,
      });

      console.log("Sign-in result:", result);

      // If password authentication requires email OTP
      const emailFactor = result.supportedFirstFactors?.find(
        (factor) => factor.strategy === "email_code",
      );

      if (emailFactor) {
        await signIn.prepareFirstFactor({
          strategy: "email_code",
          emailAddressId: emailFactor.emailAddressId,
        });

        // Go to OTP page
        navigate("/verify-otp");
        return;
      }

      // If no OTP is required and login is already complete
      if (result.status === "complete") {
        await signIn.setActive({
          session: result.createdSessionId,
        });

        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      console.error("Login error:", err);

      alert(
        err.errors?.[0]?.message ||
          "Login failed. Please check your email and password.",
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-[#1e3c42] to-[#2c5364]">
      <form
        onSubmit={handleLogin}
        className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl shadow-lg w-87.5 text-white"
      >
        <h2 className="text-3xl font-bold mb-6 text-center">Login</h2>

        <input
          type="email"
          placeholder="Email"
          className="w-full mb-4 p-3 rounded-lg bg-white/20 placeholder-gray-300 outline-none"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full mb-6 p-3 rounded-lg bg-white/20 placeholder-gray-300 outline-none"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          type="submit"
          className="w-full bg-white text-black py-3 rounded-lg font-semibold hover:bg-gray-200 transition"
        >
          Login
        </button>
      </form>
    </div>
  );
};

export default Login;

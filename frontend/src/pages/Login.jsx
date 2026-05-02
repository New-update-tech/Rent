import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSignIn } from "@clerk/clerk-react";

const Login = () => {
  const navigate = useNavigate();
  const { signIn, setActive } = useSignIn();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (!signIn) return null; // important

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const result = await signIn.create({
        identifier: email,
      });
      await signIn.prepareFirstFactor({
        strategy: "email_code",
        emailAddressId: result.supportedFirstFactors[0].emailAddressId,
      });
      await setActive({ session: result.createdSessionId });
      setTimeout(() => {
        navigate("/dashboard");
      }, 100);

      navigate("/dashboard");
    } catch (err) {
      console.log(err);
      alert(err.errors?.[0]?.message || "Login failed");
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
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full mb-6 p-3 rounded-lg bg-white/20 placeholder-gray-300 outline-none"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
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

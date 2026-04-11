import React from "react";

const Login = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-[#1e3c42] to-[#2c5364]">
      <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl shadow-lg w-87.5 text-white">
        <h2 className="text-3xl font-bold mb-6 text-center">Login</h2>

        <input
          type="email"
          placeholder="Email"
          className="w-full mb-4 p-3 rounded-lg bg-white/20 placeholder-gray-300 outline-none"
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full mb-6 p-3 rounded-lg bg-white/20 placeholder-gray-300 outline-none"
        />

        <button className="w-full bg-white text-black py-3 rounded-lg font-semibold hover:bg-gray-200 transition">
          Login
        </button>
      </div>
    </div>
  );
};

export default Login;

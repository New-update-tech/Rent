import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import {
  useUser,
  useClerk,
  UserButton,
  SignedOut,
  SignInButton,
  SignedIn,
} from "@clerk/clerk-react";

const slides = [
  {
    title: "Manage Your Properties",
    desc: "List, track, and manage all your rental properties in one place.",
  },
  {
    title: "Safe & verified tenants",
    desc: "Connect with reliable tenants and verify their information.",
  },
  {
    title: "Track Rent Easily",
    desc: "Monitor payments, tenants, and availability without stress.",
  },
  {
    title: "Stay Organized",
    desc: "Everything you need to manage rentals efficiently.",
  },
];

const Onboardings = () => {
  const [index, setIndex] = useState(0);
  const navigate = useNavigate();
  const { openSignIn, openSignUp } = useClerk();

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-screen bg-linear-to-br from-[#1e3c42] to-[#2c5364] overflow-hidden">
      {/* ✅ Background Image (SAFE) */}
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage: "url('/bg.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      ></div>

      {/* ✅ MAIN CONTENT (Always Clickable) */}
      <div className="relative z-10 px-10 py-6">
        {/* Navbar */}
        <div className="flex justify-between items-center">
          <h1 className="text-white font-bold tracking-wide">RENT MANAGER</h1>

          <div className="space-x-3">
            <SignedOut>
              <SignInButton
                className="border border-white text-white px-5 py-2 rounded-lg hover:bg-white hover:text-black transition inline-block"
                mode="redirect"
                forceRedirectUrl="/dashboard"
              />
            </SignedOut>
            <SignedIn>
              <UserButton className="border border-white text-white px-5 py-2 rounded-lg hover:bg-white hover:text-black transition inline-block" />
            </SignedIn>
            {/* <Link
              to="/sign-in"
              className="border border-white text-white px-5 py-2 rounded-lg hover:bg-white hover:text-black transition inline-block"
            >
              Login
            </Link> */}

            {/* <Link
              to="/sign-up"
              className="bg-blue-500 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition inline-block"
            >
              Get Started
            </Link> */}
          </div>
        </div>

        {/* Content */}
        <div className="grid md:grid-cols-2 items-center mt-20">
          {/* LEFT TEXT */}
          <div>
            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -40 }}
                transition={{ duration: 0.6 }}
              >
                <h1 className="text-4xl font-bold text-white leading-tight">
                  {slides[index].title}
                </h1>

                <p className="text-gray-300 mt-4 text-lg">
                  {slides[index].desc}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Main Button */}
            <button
              onClick={openSignUp}
              className="mt-10 bg-blue-500 px-6 py-3 rounded-lg text-white hover:bg-blue-700 transition"
            >
              Get Started
            </button>
            <div className="flex justify-center items-center">
              <img
                src="/house.svg"
                className="w-130 h-90 translate-y-5 pointer-events-none"
              />
            </div>
          </div>

          {/* RIGHT IMAGE */}
          <div className="hidden md:flex justify-center -mt-25">
            <img
              src="/Subtract.svg"
              alt="house"
              className="w-100 pointer-events-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboardings;

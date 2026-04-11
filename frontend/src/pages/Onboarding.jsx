import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const slides = [
  {
    title: "Manage Your Properties",
    desc: "List, track, and manage all your rental properties in one place.",
    image: "/house1.png",
  },
  {
    title: "Track Rent Easily",
    desc: "Monitor payments, tenants, and availability without stress.",
    image: "/house2.png",
  },
  {
    title: "Stay Organized",
    desc: "Everything you need to manage rentals efficiently.",
    image: "/house3.png",
  },
];

function Onboarding() {
  const [index, setIndex] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (index < slides.length - 1) {
      setIndex(index + 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem("seenOnboarding", true);
    navigate("/login");
  };

  const handleGetStarted = () => {
    localStorage.setItem("seenOnboarding", true);
    navigate("/login");
  };

  return (
    <div className="h-screen bg-[#0F172A] flex flex-col justify-between text-white">
      {/* Top Bar */}
      <div className="flex justify-end p-4">
        <button onClick={() => navigate("/login")} className="text-sm">
          Sign In
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-col items-center text-center px-6">
        {/* Image */}
        <motion.img
          key={index}
          src={slides[index].image}
          alt="onboarding"
          className="w-72 mb-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        />

        {/* Text */}
        <motion.div
          key={slides[index].title}
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-2xl font-semibold mb-3">{slides[index].title}</h1>

          <p className="text-gray-300 text-sm">{slides[index].desc}</p>
        </motion.div>
      </div>

      {/* Bottom Section */}
      <div className="p-6">
        {/* Dots */}
        <div className="flex justify-center mb-4">
          {slides.map((_, i) => (
            <div
              key={i}
              className={`h-2 w-2 mx-1 rounded-full ${
                i === index ? "bg-white" : "bg-gray-500"
              }`}
            />
          ))}
        </div>

        {/* Buttons */}
        <div className="flex justify-between items-center">
          <button onClick={handleSkip} className="text-gray-400">
            Skip
          </button>

          {index === slides.length - 1 ? (
            <button
              onClick={handleGetStarted}
              className="bg-white text-black px-6 py-2 rounded-lg"
            >
              Get Started
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="bg-white text-black px-6 py-2 rounded-lg"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Onboarding;

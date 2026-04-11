import React, { useState } from "react";

const InputField = ({ label, type = "text" }) => {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);

  const isActive = focused || value;

  return (
    <div className="relative w-full">
      {/* Input */}
      <input
        type={type}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="w-full h-12 px-3 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
      />

      {/* Label */}
      <label
        className={`absolute left-3 bg-white px-1 transition-all duration-200
        ${
          isActive
            ? "-top-2 text-xs text-blue-500"
            : "top-1/2 -translate-y-1/2 text-gray-400"
        }`}
      >
        {label}
      </label>
    </div>
  );
};

export default InputField;

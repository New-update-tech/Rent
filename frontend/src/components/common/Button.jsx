import React from "react";

const Button = ({ onClick, text = "Add Tenant", type = "button" }) => {
  return (
    <div className="flex justify-end pr-4 pb-1">
      <button
        type={type}
        className=" group px-7 py-1 bg-blue-500 rounded-sm text-white cursor-pointer active:scale-95 transition duration-300 hover:bg-blue-700"
        onClick={onClick}
      >
        <p className="relative h-5 overflow-hidden">
          <span className="block transition-transform duration-300 group-hover:-translate-y-full">
            {text}
          </span>
          <span className="absolute w-full top-full left-1/2 -translate-x-1/2 block transition-transform duration-300 group-hover:-translate-y-full">
            {text}
          </span>
        </p>
      </button>
    </div>
  );
};

export default Button;

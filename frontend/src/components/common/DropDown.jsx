import React from "react";

const DropDown = ({ label, options, value, onChange }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  // const countries = ["Germany", "Canada", "United States", "Russia", "India"];

  const handleSelect = (option) => {
    onChange(option); // update parent
    setIsOpen(false);
  };

  return (
    <div>
      <div className="flex flex-col text-sm relative ">
        <label className="text-sm text-gray-600">{label}</label>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full h-13 px-4 border border-gray-400 rounded-lg bg-white text-gray-800 p-3 mt-1 hover:bg-gray-50 focus:outline-none flex items-center justify-between"
        >
          <span>{value || "Choose"}</span>
          <svg
            className={`w-5 h-5 inline float-right transition-transform duration-200 ${isOpen ? "rotate-0" : "-rotate-90"}`}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="#6B7280"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {isOpen && (
          <ul className="absolute top-full left-0 w-full bg-white border border-gray-300 rounded mt-1 shadow z-10">
            {options.map((item) => (
              <li
                key={item}
                onClick={() => {
                  handleSelect(item);
                }}
                className="px-4 py-2 hover:bg-indigo-500 hover:text-white cursor-pointer"
              >
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default DropDown;

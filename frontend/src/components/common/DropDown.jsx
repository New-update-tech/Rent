import React from "react";

const DropDown = ({ label, options, value, onChange }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const normalizedOptions = options.map((opt) =>
    typeof opt === "string" ? { label: opt, value: opt } : opt,
  );

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);

  const handleSelect = (option) => {
    onChange(option.value);
    setIsOpen(false);
  };

  return (
    <div className="flex flex-col text-sm relative">
      <label className="text-sm text-gray-600">{label}</label>

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 border rounded-lg p-3 mt-1 flex justify-between"
      >
        <span>{selectedOption ? selectedOption.label : "Choose"}</span>
      </button>

      {isOpen && (
        <ul className="absolute top-full left-0 w-full max-h-60 overflow-y-auto bg-white border rounded mt-1 shadow z-30">
          {normalizedOptions.length === 0 ? (
            <li className="px-4 py-2 text-gray-500">No options available</li>
          ) : (
            normalizedOptions.map((item) => (
              <li
                key={item.value}
                onClick={() => {
                  if (!item.disabled) {
                    handleSelect(item);
                  }
                }}
                className={`px-4 py-2 ${
                  item.disabled
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "cursor-pointer hover:bg-indigo-500 hover:text-white"
                }`}
              >
                {item.label}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};

export default DropDown;

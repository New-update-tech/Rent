import React from "react";

const CheckBox = ({ fecility, label, name, checked, onChange }) => {
  return (
    <label className="flex items-center gap-3 cursor-pointer text-sm text-gray-700">
      <input
        type="checkbox"
        className="w-5 h-5"
        checked={Boolean(checked)}
        onChange={(e) => onChange && onChange(name, e.target.checked)}
      />

      <span>{label || fecility}</span>
    </label>
  );
};

export default CheckBox;

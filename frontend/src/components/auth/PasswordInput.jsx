import { useState } from "react";
import { inputClasses, labelClasses } from "./fieldStyles";

const EyeIcon = ({ visible }) => {
  if (visible) {
    return (
      <svg
        aria-hidden="true"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M2.25 12S5.25 6.75 12 6.75 21.75 12 21.75 12 18.75 17.25 12 17.25 2.25 12 2.25 12Z"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
        <circle
          cx="12"
          cy="12"
          r="3"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M3 3 21 21"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      <path
        d="M10.585 10.587A2 2 0 0 0 13.414 13.414"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      <path
        d="M9.363 5.365A10.742 10.742 0 0 1 12 4.875c6.75 0 9.75 5.25 9.75 5.25a16.434 16.434 0 0 1-3.017 3.657"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      <path
        d="M6.228 6.228A16.832 16.832 0 0 0 2.25 12s3 5.25 9.75 5.25a10.8 10.8 0 0 0 2.636-.327"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
};

const PasswordInput = ({
  label,
  placeholder = "",
  type = "password",
  value,
  onChange,
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block w-full">
      <span className={labelClasses}>{label}</span>

      <div className="relative">
        <input
          type={visible ? "text" : type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`${inputClasses} pr-12`}
        />

        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="absolute inset-y-0 right-4 flex items-center text-black/70 transition hover:text-black"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          <EyeIcon visible={visible} />
        </button>
      </div>
    </label>
  );
};

export default PasswordInput;

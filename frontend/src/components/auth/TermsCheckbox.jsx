import { useId } from "react";

const TermsCheckbox = ({
  label = "I agree to the",
  termsText = "terms & conditions",
  defaultChecked = false,
  onChange,
  onTermsClick,
}) => {
  const checkboxId = useId();

  return (
    <div className="flex flex-wrap items-center gap-3 text-[15px] leading-6 text-slate-700 sm:text-[16px]">
      <input
        id={checkboxId}
        type="checkbox"
        defaultChecked={defaultChecked}
        onChange={onChange}
        className="h-5 w-5 rounded-sm border border-slate-300 text-[#2245a6] focus:ring-2 focus:ring-blue-500/20"
      />

      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={checkboxId} className="cursor-pointer">
          {label}
        </label>

        <button
          type="button"
          onClick={onTermsClick}
          className="font-medium text-[#2245a6] underline decoration-solid underline-offset-2 transition hover:text-[#17388c]"
        >
          {termsText}
        </button>
      </div>
    </div>
  );
};

export default TermsCheckbox;

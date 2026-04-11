const PrimaryButton = ({
  children = "Create an account",
  type = "button",
  className = "",
}) => {
  const classes = `w-full rounded-md bg-[#3b5ccc] px-6 py-3.5 text-center text-[17px] font-medium text-white shadow-[0_8px_24px_rgba(59,92,204,0.24)] transition hover:bg-[#2f4cac] focus:outline-none focus:ring-4 focus:ring-blue-500/20 ${className}`.trim();

  return (
    <button type={type} className={classes}>
      {children}
    </button>
  );
};

export default PrimaryButton;

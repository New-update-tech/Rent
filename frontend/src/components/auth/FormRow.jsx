const FormRow = ({ children, className = "" }) => {
  const classes = `grid grid-cols-1 gap-4 md:grid-cols-2 ${className}`.trim();

  return <div className={classes}>{children}</div>;
};

export default FormRow;

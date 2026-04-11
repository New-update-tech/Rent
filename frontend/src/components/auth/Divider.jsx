const Divider = ({ text = "Or register with" }) => {
  return (
    <div className="flex items-center gap-4 py-1">
      <div className="h-px flex-1 bg-slate-300" />
      <span className="shrink-0 text-[14px] font-medium uppercase tracking-[0.08em] text-slate-500">
        {text}
      </span>
      <div className="h-px flex-1 bg-slate-300" />
    </div>
  );
};

export default Divider;

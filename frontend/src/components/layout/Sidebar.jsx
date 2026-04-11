const Sidebar = ({ items, activeItem, profile }) => {
  return (
    <aside className="flex h-full w-full flex-col border-b border-white/10 bg-slate-950/70 px-4 py-6 backdrop-blur-xl lg:w-[250px] lg:border-b-0 lg:border-r">
      <div className="mb-8 px-2">
        <p className="font-['Exo_2',sans-serif] text-xl font-bold tracking-[0.08em] text-white">
          RENT MANAGER
        </p>
      </div>

      <nav className="flex-1">
        <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
          {items.map((item) => {
            const isActive = item.label === activeItem;

            return (
              <button
                key={item.label}
                className={`flex min-w-max items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium transition duration-200 lg:w-full ${
                  isActive
                    ? "bg-sky-500/15 text-white shadow-[inset_0_0_0_1px_rgba(56,189,248,0.28)]"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className={isActive ? "text-sky-300" : "text-slate-500"}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <div className="mt-8 space-y-2 border-t border-white/10 pt-6">
        <div className="flex items-center gap-3 rounded-2xl bg-white/5 px-3 py-3">
          <img
            src={profile.avatar}
            alt={profile.name}
            className="h-11 w-11 rounded-full object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {profile.name}
            </p>
            <p className="truncate text-xs text-slate-400">{profile.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

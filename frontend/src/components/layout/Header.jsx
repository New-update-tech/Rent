9;
const Header = ({ title, subtitle, profile, onMenuClick, actions }) => {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="mt-1 rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200 transition hover:bg-white/10 lg:hidden"
          aria-label="Toggle sidebar"
        >
          {actions?.menuIcon}
        </button>

        <div>
          <h1 className="text-3xl font-semibold text-white">{title}</h1>
          <p className="mt-2 text-sm text-slate-400">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 self-start sm:self-auto">
        {actions?.search}

        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-3 py-2 backdrop-blur-xl">
          <img
            src={profile.avatar}
            alt={profile.name}
            className="h-11 w-11 rounded-full object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {profile.name}
            </p>
            <p className="truncate text-xs text-slate-400">{profile.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

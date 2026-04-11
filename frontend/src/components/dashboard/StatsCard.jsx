const StatsCard = ({ stat }) => {
  return (
    <article className="rounded-xl border border-white/10 bg-white/10 p-6 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-sky-400/30 hover:bg-white/12">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-400">
            {stat.label}
          </p>
          <p className="text-3xl font-semibold text-white">{stat.value}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-3 text-sky-300">
          {stat.icon}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <span className="text-sm text-slate-400">{stat.caption}</span>
        <span className="text-sm font-medium text-emerald-300">{stat.trend}</span>
      </div>
    </article>
  );
};

export default StatsCard;

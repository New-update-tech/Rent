const PropertyCard = ({ property, className = "" }) => {
  return (
    <article
      className={`group overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-sky-400/40 hover:bg-white/8 ${className}`.trim()}
    >
      <div className="relative h-40 overflow-hidden">
        <img
          src={property.image}
          alt={property.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full border border-emerald-300/30 bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-200">
          {property.status}
        </span>
      </div>

      <div className="space-y-4 p-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-white">{property.name}</h3>
          <p className="text-sm text-slate-400">{property.location}</p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-sm">
          <div className="rounded-xl bg-slate-900/50 px-3 py-2">
            <p className="text-slate-500">Units</p>
            <p className="mt-1 font-semibold text-slate-100">{property.units}</p>
          </div>
          <div className="rounded-xl bg-slate-900/50 px-3 py-2">
            <p className="text-slate-500">Filled</p>
            <p className="mt-1 font-semibold text-slate-100">{property.filled}</p>
          </div>
          <div className="rounded-xl bg-slate-900/50 px-3 py-2">
            <p className="text-slate-500">Vacant</p>
            <p className="mt-1 font-semibold text-slate-100">{property.vacant}</p>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
              Monthly Revenue
            </p>
            <p className="mt-1 text-lg font-semibold text-white">
              {property.revenue}
            </p>
          </div>

          <button className="rounded-xl border border-sky-400/30 bg-sky-400/10 px-4 py-2 text-sm font-medium text-sky-200 transition hover:border-sky-300/50 hover:bg-sky-400/20">
            View Details
          </button>
        </div>
      </div>
    </article>
  );
};

export default PropertyCard;

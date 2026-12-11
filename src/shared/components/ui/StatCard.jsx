const StatCard = ({ label, value, className = "" }) => {
  return (
    <div
      className={`bg-black/20 rounded-2xl border border-white/15 px-4 py-3 sm:px-5 sm:py-4 flex flex-col justify-center ${className}`}
    >
      <p className="text-[10px] sm:text-xs tracking-[0.25em] text-white/80 uppercase mb-1">
        {label}
      </p>
      <p className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white">
        {value}
      </p>
    </div>
  );
};

export default StatCard;

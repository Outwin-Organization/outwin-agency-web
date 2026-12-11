export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#45B7BA] border-t-transparent"></div>
        <p className="text-[#45B7BA] text-lg font-semibold animate-pulse">Loading Outwin Experience...</p>
      </div>
    </div>
  );
}


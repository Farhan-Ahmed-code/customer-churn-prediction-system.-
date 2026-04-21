export default function LoadingSpinner({ small = false }) {
  if (small) {
    return (
      <svg
        className="animate-spin h-4 w-4 text-white"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 gap-6 animate-fade-in">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full bg-brand-100 animate-pulse-ring" />
        <div className="relative w-16 h-16 rounded-full border-4 border-brand-200 border-t-brand-600 animate-spin-slow" />
      </div>
      <div className="text-center">
        <p className="text-slate-700 font-semibold text-base">Analyzing customer data…</p>
        <p className="text-slate-400 text-sm mt-1">Running XGBoost inference</p>
      </div>
    </div>
  )
}

import { Check } from 'lucide-react'

export default function StepIndicator({ steps, current }) {
  return (
    <div className="relative flex items-center justify-between">
      {/* Connector line */}
      <div className="absolute top-5 left-0 right-0 h-px bg-slate-200 z-0" />
      <div
        className="absolute top-5 left-0 h-px bg-brand-500 z-0 transition-all duration-500"
        style={{ width: `${(current / (steps.length - 1)) * 100}%` }}
      />

      {steps.map((label, i) => {
        const done    = i < current
        const active  = i === current
        return (
          <div key={label} className="relative z-10 flex flex-col items-center gap-2">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300
                ${done   ? 'bg-brand-600 border-brand-600 text-white shadow-md shadow-brand-200'   : ''}
                ${active ? 'bg-white border-brand-500 text-brand-600 shadow-lg shadow-brand-100 scale-110' : ''}
                ${!done && !active ? 'bg-white border-slate-200 text-slate-400' : ''}
              `}
            >
              {done ? <Check size={16} strokeWidth={3} /> : i + 1}
            </div>
            <span
              className={`text-xs font-semibold transition-colors duration-300 whitespace-nowrap
                ${active ? 'text-brand-600' : done ? 'text-slate-500' : 'text-slate-400'}
              `}
            >
              {label}
            </span>
          </div>
        )
      })}
    </div>
  )
}

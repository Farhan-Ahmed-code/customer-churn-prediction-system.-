import { BrainCircuit, Zap } from 'lucide-react'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/70 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-md shadow-brand-200">
            <BrainCircuit size={20} className="text-white" />
          </div>
          <div>
            <span className="text-lg font-bold text-slate-800 tracking-tight">
              Churn<span className="text-brand-600">Sense</span>
            </span>
            <p className="text-[10px] text-slate-400 font-medium -mt-0.5 tracking-widest uppercase">AI Analytics</p>
          </div>
        </div>

        {/* Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
          <Zap size={12} className="fill-emerald-500 text-emerald-500" />
          XGBoost Model · Live
        </div>
      </div>
    </header>
  )
}

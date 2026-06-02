import { useEffect, useState } from 'react'
import {
  AlertTriangle, CheckCircle2, RotateCcw,
  TrendingUp, CreditCard, Clock, FileText,
  ShieldAlert, Info, Briefcase
} from 'lucide-react'

/* ── Generic Risk Factor Logic ─────────────────────────────────────────────── */
function getRiskFactors(input, domain) {
  const factors = []

  // Domain-specific logic
  if (domain === 'telecom') {
    if (input.Contract === 'Month-to-month')
      factors.push({ icon: FileText, label: 'Month-to-month contract', impact: 'high', desc: 'Short-term contracts have the highest churn rate.' })
    if (input['Monthly Charges'] > 70)
      factors.push({ icon: CreditCard, label: 'High monthly charges', impact: 'high', desc: 'Charges above $70/mo correlate with churn.' })
  } else if (domain === 'saas') {
    if (input['Days Since Last Login'] > 30)
      factors.push({ icon: Clock, label: 'Low Activity', impact: 'high', desc: 'Customers inactive for >30 days are at critical risk.' })
    if (input['Bugs Reported'] > 5)
      factors.push({ icon: AlertTriangle, label: 'High Bug Volume', impact: 'medium', desc: 'Frequent technical issues drive churn.' })
  } else if (domain === 'ecommerce') {
    if (input['Return Rate %'] > 20)
      factors.push({ icon: RotateCcw, label: 'High Return Rate', impact: 'medium', desc: 'Frequent returns often lead to account abandonment.' })
  }

  // Fallback for missing factors
  if (factors.length === 0) {
    factors.push({ icon: Info, label: 'Standard Risk Profile', impact: 'low', desc: 'The AI model is analyzing behavioral patterns across 20+ features.' })
  }

  return factors.slice(0, 5)
}

function ImpactBadge({ impact }) {
  const map = {
    high: 'bg-red-100  text-red-700  border-red-200',
    medium: 'bg-amber-100 text-amber-700 border-amber-200',
    low: 'bg-blue-100 text-blue-700 border-blue-200',
    protective: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  }
  const labels = { high: 'High Risk', medium: 'Medium', low: 'Low', protective: 'Protective' }
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${map[impact]}`}>
      {labels[impact]}
    </span>
  )
}

export default function ResultCard({ result, onReset }) {
  const [barWidth, setBarWidth] = useState(0)

  // Use new standardized keys from the ML engine
  const prediction = result.churn_risk || result.Prediction;
  const isChurn = prediction === 'Churn'
  const probabilityRaw = result.detail?.churn_probability ?? 0
  const displayProbability = result.probability || `${probabilityRaw}%`
  const domain = result.domain || 'telecom'

  const factors = getRiskFactors(result.input ?? {}, domain)

  const riskLevel = probabilityRaw >= 70 ? 'High' : probabilityRaw >= 40 ? 'Medium' : 'Low'
  const gaugeClass = probabilityRaw >= 70 ? 'gauge-high' : probabilityRaw >= 40 ? 'gauge-medium' : 'gauge-low'

  const riskColors = {
    High: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', icon: AlertTriangle },
    Medium: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', icon: AlertTriangle },
    Low: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', icon: CheckCircle2 },
  }
  const { bg, border, text, icon: RiskIcon } = riskColors[riskLevel]

  useEffect(() => {
    const t = setTimeout(() => setBarWidth(probabilityRaw), 120)
    return () => clearTimeout(t)
  }, [probabilityRaw])

  return (
    <div className="space-y-5 animate-slide-up">
      {/* ── Hero result card ── */}
      <div className={`card ${bg} ${border} border-2 relative overflow-hidden`}>
        {/* Domain Badge */}
        <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1 rounded-full bg-white/50 border border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          <Briefcase size={10} className="text-slate-400" />
          {domain}
        </div>

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-1">Prediction Result</p>
            <h2 className={`text-3xl font-extrabold tracking-tight ${text}`}>
              {prediction}
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Churn probability: <strong className={text}>{displayProbability}</strong>
            </p>
          </div>
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isChurn ? 'bg-red-100' : 'bg-emerald-100'} shrink-0`}>
            <RiskIcon size={32} className={text} />
          </div>
        </div>

        {/* ── Probability gauge ── */}
        <div className="mt-6">
          <div className="flex justify-between text-xs text-slate-500 font-medium mb-2">
            <span>Churn Probability</span>
            <span className={`font-bold ${text}`}>{probabilityRaw.toFixed(1)}%</span>
          </div>
          <div className="w-full h-3.5 bg-white/80 rounded-full border border-slate-200 overflow-hidden shadow-inner">
            <div
              className={`h-full rounded-full progress-bar-fill ${gaugeClass} shadow-sm`}
              style={{ width: `${barWidth}%` }}
            />
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2">
          <span className="text-sm text-slate-600 font-medium">Risk Level:</span>
          <span className={`px-3 py-1 rounded-full text-sm font-bold border ${bg} ${border} ${text}`}>
            {riskLevel} Risk
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="card text-center py-4">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Churn</p>
          <p className="text-3xl font-extrabold text-red-500">{probabilityRaw.toFixed(1)}%</p>
        </div>
        <div className="card text-center py-4">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Retention</p>
          <p className="text-3xl font-extrabold text-emerald-500">
            {(100 - probabilityRaw).toFixed(1)}%
          </p>
        </div>
      </div>

      {/* ── Risk factors ── */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Info size={16} className="text-blue-500" />
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest">Industry Risk Drivers ({domain})</h3>
        </div>
        <div className="space-y-3">
          {factors.map((f, i) => (
            <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <f.icon size={18} className="text-slate-500 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-slate-700">{f.label}</span>
                  <ImpactBadge impact={f.impact} />
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-center pb-4">
        <button onClick={onReset} className="btn-secondary gap-2 px-6 py-2.5">
          <RotateCcw size={15} />
          Analyze Another Customer
        </button>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import {
  AlertTriangle, CheckCircle2, RotateCcw,
  TrendingUp, CreditCard, Wifi, Clock, FileText,
  ShieldAlert, Info,
} from 'lucide-react'

/* ── Risk factors analysis ─────────────────────────────────────────────── */
function getRiskFactors(input) {
  const factors = []

  if (input.Contract === 'Month-to-month')
    factors.push({ icon: FileText,  label: 'Month-to-month contract', impact: 'high',
      desc: 'Short-term contracts have the highest churn rate.' })

  if (input.InternetService === 'Fiber optic')
    factors.push({ icon: Wifi, label: 'Fiber optic service', impact: 'medium',
      desc: 'Fiber customers churn more often than DSL users.' })

  if (parseFloat(input.MonthlyCharges) > 70)
    factors.push({ icon: CreditCard, label: `High monthly charge ($${input.MonthlyCharges})`, impact: 'high',
      desc: 'Charges above $70/mo correlate strongly with churn.' })

  if (input.tenure < 12)
    factors.push({ icon: Clock, label: `Low tenure (${input.tenure} months)`, impact: 'medium',
      desc: 'New customers in first year are at higher risk.' })

  if (input.TechSupport === 'No' && input.InternetService !== 'No')
    factors.push({ icon: ShieldAlert, label: 'No tech support', impact: 'medium',
      desc: 'Customers without support are more likely to leave.' })

  if (input.PaymentMethod === 'Electronic check')
    factors.push({ icon: CreditCard, label: 'Electronic check payment', impact: 'low',
      desc: 'This payment method has the highest churn association.' })

  if (input.PaperlessBilling === 'Yes')
    factors.push({ icon: FileText, label: 'Paperless billing enabled', impact: 'low',
      desc: 'Paperless billing is slightly correlated with churn.' })

  // Protective factors
  if (input.Contract === 'Two year')
    factors.push({ icon: CheckCircle2, label: 'Two-year contract', impact: 'protective',
      desc: 'Long-term contracts significantly reduce churn risk.' })

  if (input.tenure >= 36)
    factors.push({ icon: TrendingUp, label: `Strong tenure (${input.tenure} months)`, impact: 'protective',
      desc: 'Long-tenured customers are far less likely to churn.' })

  return factors.slice(0, 5)
}

/* ── Impact badge ──────────────────────────────────────────────────────── */
function ImpactBadge({ impact }) {
  const map = {
    high:       'bg-red-100  text-red-700  border-red-200',
    medium:     'bg-amber-100 text-amber-700 border-amber-200',
    low:        'bg-blue-100 text-blue-700 border-blue-200',
    protective: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  }
  const labels = { high: 'High Risk', medium: 'Medium', low: 'Low', protective: 'Protective' }
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${map[impact]}`}>
      {labels[impact]}
    </span>
  )
}

/* ── Main card ─────────────────────────────────────────────────────────── */
export default function ResultCard({ result, onReset }) {
  const [barWidth, setBarWidth] = useState(0)
  const isChurn      = result.Prediction === 'Churn'
  const probability  = result.detail?.churn_probability ?? 0
  const factors      = getRiskFactors(result.input ?? {})

  // Determine risk level
  const riskLevel = probability >= 70 ? 'High' : probability >= 40 ? 'Medium' : 'Low'
  const gaugeClass = probability >= 70 ? 'gauge-high' : probability >= 40 ? 'gauge-medium' : 'gauge-low'
  const riskColors = {
    High:   { bg: 'bg-red-50',     border: 'border-red-200',   text: 'text-red-700',   icon: AlertTriangle },
    Medium: { bg: 'bg-amber-50',   border: 'border-amber-200', text: 'text-amber-700', icon: AlertTriangle },
    Low:    { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', icon: CheckCircle2 },
  }
  const { bg, border, text, icon: RiskIcon } = riskColors[riskLevel]

  useEffect(() => {
    const t = setTimeout(() => setBarWidth(probability), 120)
    return () => clearTimeout(t)
  }, [probability])

  return (
    <div className="space-y-5 animate-slide-up">
      {/* ── Hero result card ── */}
      <div className={`card ${bg} ${border} border-2`}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-1">Prediction Result</p>
            <h2 className={`text-3xl font-extrabold tracking-tight ${text}`}>
              {result.Prediction}
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Churn probability: <strong className={text}>{result.Probability}</strong>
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
            <span className={`font-bold ${text}`}>{probability.toFixed(1)}%</span>
          </div>
          <div className="w-full h-3.5 bg-white/80 rounded-full border border-slate-200 overflow-hidden shadow-inner">
            <div
              className={`h-full rounded-full progress-bar-fill ${gaugeClass} shadow-sm`}
              style={{ width: `${barWidth}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 mt-1.5">
            <span>0% — Safe</span>
            <span>50% — Borderline</span>
            <span>100% — Critical</span>
          </div>
        </div>

        {/* ── Risk level pill ── */}
        <div className="mt-5 flex items-center gap-2">
          <span className="text-sm text-slate-600 font-medium">Risk Level:</span>
          <span className={`px-3 py-1 rounded-full text-sm font-bold border ${bg} ${border} ${text}`}>
            {riskLevel} Risk
          </span>
        </div>
      </div>

      {/* ── Probability split ── */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card text-center">
          <p className="text-xs text-slate-500 font-medium uppercase tracking-widest mb-1">Churn</p>
          <p className="text-3xl font-extrabold text-red-500">{probability.toFixed(1)}%</p>
        </div>
        <div className="card text-center">
          <p className="text-xs text-slate-500 font-medium uppercase tracking-widest mb-1">No Churn</p>
          <p className="text-3xl font-extrabold text-emerald-500">
            {result.detail?.no_churn_probability?.toFixed(1) ?? (100 - probability).toFixed(1)}%
          </p>
        </div>
      </div>

      {/* ── Risk factors ── */}
      {factors.length > 0 && (
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Info size={16} className="text-brand-500" />
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-widest">Key Risk Factors</h3>
          </div>
          <div className="space-y-3">
            {factors.map((f, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors">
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
      )}

      {/* ── Reset button ── */}
      <div className="flex justify-center pb-4">
        <button onClick={onReset} className="btn-secondary gap-2">
          <RotateCcw size={15} />
          Analyze Another Customer
        </button>
      </div>
    </div>
  )
}

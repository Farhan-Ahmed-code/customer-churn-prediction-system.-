import { CreditCard, FileText, IndianRupee, Receipt, CalendarClock } from 'lucide-react'

const SectionTitle = ({ icon: Icon, title, subtitle }) => (
  <div className="flex items-center gap-3 mb-6">
    <div className="w-9 h-9 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center">
      <Icon size={18} className="text-brand-600" />
    </div>
    <div>
      <h2 className="text-base font-bold text-slate-800">{title}</h2>
      {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
    </div>
  </div>
)

export default function AccountInfo({ form }) {
  const { register, formState: { errors } } = form

  return (
    <div>
      <SectionTitle
        icon={CreditCard}
        title="Account & Billing"
        subtitle="Step 3 of 3 — Contract and payment details"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Contract */}
        <div className="sm:col-span-2">
          <label className="form-label" htmlFor="Contract">Contract Type</label>
          <div className="grid grid-cols-3 gap-3">
            {['Month-to-month', 'One year', 'Two year'].map(opt => {
              const riskLabel = opt === 'Month-to-month' ? '⚡ Highest Risk'
                              : opt === 'One year'       ? '✅ Medium Risk'
                              : '🛡️ Lowest Risk'
              const riskColor = opt === 'Month-to-month' ? 'text-red-500'
                              : opt === 'One year'       ? 'text-amber-500'
                              : 'text-emerald-600'
              return (
                <label
                  key={opt}
                  htmlFor={`contract-${opt}`}
                  className="flex flex-col items-center gap-1 p-3 rounded-xl border border-slate-200 bg-white cursor-pointer
                             hover:border-brand-300 hover:bg-brand-50 transition-all duration-150 text-center
                             has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50 has-[:checked]:shadow-md has-[:checked]:shadow-brand-100"
                >
                  <input
                    type="radio"
                    id={`contract-${opt}`}
                    value={opt}
                    className="sr-only"
                    {...register('Contract')}
                  />
                  <CalendarClock size={20} className="text-brand-500" />
                  <span className="text-xs font-semibold text-slate-700">{opt}</span>
                  <span className={`text-[10px] font-medium ${riskColor}`}>{riskLabel}</span>
                </label>
              )
            })}
          </div>
        </div>

        {/* Paperless Billing */}
        <div>
          <label className="form-label" htmlFor="PaperlessBilling">Paperless Billing</label>
          <div className="relative">
            <FileText size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none z-10" />
            <select id="PaperlessBilling" className="form-select pl-10" {...register('PaperlessBilling')}>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>
        </div>

        {/* Payment Method */}
        <div>
          <label className="form-label" htmlFor="PaymentMethod">Payment Method</label>
          <div className="relative">
            <CreditCard size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none z-10" />
            <select id="PaymentMethod" className="form-select pl-10" {...register('PaymentMethod')}>
              <option value="Electronic check">Electronic check</option>
              <option value="Mailed check">Mailed check</option>
              <option value="Bank transfer (automatic)">Bank transfer (automatic)</option>
              <option value="Credit card (automatic)">Credit card (automatic)</option>
            </select>
          </div>
        </div>

        {/* Monthly Charges */}
        <div>
          <label className="form-label" htmlFor="MonthlyCharges">
            Monthly Charges (₹)
            <span className="ml-2 text-slate-400 font-normal text-xs">— Enter in Indian Rupees</span>
          </label>
          <div className="relative">
            <IndianRupee size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none z-10" />
            <input
              id="MonthlyCharges"
              type="number"
              step="1"
              min={0}
              placeholder="e.g. 5,800"
              className={`form-input pl-10 ${errors.MonthlyCharges ? 'border-red-300' : ''}`}
              {...register('MonthlyCharges', {
                required: 'Monthly charges required',
                min: { value: 0, message: 'Must be ≥ 0' },
              })}
            />
          </div>
          {errors.MonthlyCharges && <p className="text-red-500 text-xs mt-1">{errors.MonthlyCharges.message}</p>}
        </div>

        {/* Total Charges */}
        <div>
          <label className="form-label" htmlFor="TotalCharges">
            Total Charges (₹)
            <span className="ml-2 text-slate-400 font-normal text-xs">— Enter in Indian Rupees</span>
          </label>
          <div className="relative">
            <Receipt size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none z-10" />
            <input
              id="TotalCharges"
              type="number"
              step="1"
              min={0}
              placeholder="e.g. 65,000"
              className={`form-input pl-10 ${errors.TotalCharges ? 'border-red-300' : ''}`}
              {...register('TotalCharges', {
                required: 'Total charges required',
                min: { value: 0, message: 'Must be ≥ 0' },
              })}
            />
          </div>
          {errors.TotalCharges && <p className="text-red-500 text-xs mt-1">{errors.TotalCharges.message}</p>}
        </div>
      </div>

      {/* Summary tip */}
      <div className="mt-5 p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-100 text-emerald-700 text-xs flex gap-2">
        <span className="font-bold shrink-0">✅</span>
        <span>Almost there! Click <strong>Predict Churn</strong> and our XGBoost model will run inference and return results in milliseconds.</span>
      </div>
    </div>
  )
}

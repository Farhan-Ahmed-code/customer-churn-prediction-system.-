import { User, Clock, Users, Heart } from 'lucide-react'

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

export default function PersonalInfo({ form }) {
  const { register, formState: { errors } } = form

  return (
    <div>
      <SectionTitle
        icon={User}
        title="Personal Information"
        subtitle="Step 1 of 3 — Customer demographics"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Gender */}
        <div>
          <label className="form-label" htmlFor="gender">Gender</label>
          <div className="input-icon-wrapper">
            <User size={15} className="input-icon" />
            <select id="gender" className="form-select input-with-icon" {...register('gender', { required: true })}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
        </div>

        {/* Senior Citizen */}
        <div>
          <label className="form-label" htmlFor="SeniorCitizen">Senior Citizen</label>
          <div className="input-icon-wrapper">
            <Users size={15} className="input-icon" />
            <select id="SeniorCitizen" className="form-select input-with-icon" {...register('SeniorCitizen', { valueAsNumber: true })}>
              <option value={0}>No</option>
              <option value={1}>Yes</option>
            </select>
          </div>
        </div>

        {/* Partner */}
        <div>
          <label className="form-label" htmlFor="Partner">Partner</label>
          <div className="input-icon-wrapper">
            <Heart size={15} className="input-icon" />
            <select id="Partner" className="form-select input-with-icon" {...register('Partner')}>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>
        </div>

        {/* Dependents */}
        <div>
          <label className="form-label" htmlFor="Dependents">Dependents</label>
          <div className="input-icon-wrapper">
            <Users size={15} className="input-icon" />
            <select id="Dependents" className="form-select input-with-icon" {...register('Dependents')}>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>
        </div>

        {/* Tenure */}
        <div className="sm:col-span-2">
          <label className="form-label" htmlFor="tenure">
            Tenure (months)
            <span className="ml-2 text-slate-400 font-normal text-xs">— How long the customer has been with the company</span>
          </label>
          <div className="input-icon-wrapper">
            <Clock size={15} className="input-icon" />
            <input
              id="tenure"
              type="number"
              min={0}
              max={72}
              placeholder="e.g. 24"
              className={`form-input input-with-icon ${errors.tenure ? 'border-red-300 focus:ring-red-400' : ''}`}
              {...register('tenure', {
                required: 'Tenure is required',
                min: { value: 0, message: 'Must be 0 or more' },
                max: { value: 72, message: 'Max 72 months' },
              })}
            />
          </div>
          {errors.tenure && <p className="text-red-500 text-xs mt-1">{errors.tenure.message}</p>}
        </div>
      </div>

      {/* Tip */}
      <div className="mt-5 p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 text-blue-700 text-xs flex gap-2">
        <span className="font-bold shrink-0">💡</span>
        <span>Senior citizens and customers with dependents tend to have different churn patterns — fill accurately for better predictions.</span>
      </div>
    </div>
  )
}

import { Wifi, Phone, Monitor, Shield, Cloud, Tv, Headphones, Server } from 'lucide-react'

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

const SelectField = ({ id, label, icon: Icon, options, register, name }) => (
  <div>
    <label className="form-label" htmlFor={id}>{label}</label>
    <div className="relative">
      <Icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none z-10" />
      <select id={id} className="form-select pl-10" {...register(name)}>
        {options.map(o => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  </div>
)

const yesNo      = ['Yes', 'No']
const yesNoPhone = ['Yes', 'No', 'No phone service']
const yesNoNet   = ['Yes', 'No', 'No internet service']

export default function ServicesInfo({ form }) {
  const { register } = form

  return (
    <div>
      <SectionTitle
        icon={Wifi}
        title="Subscribed Services"
        subtitle="Step 2 of 3 — Products & add-ons"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <SelectField id="PhoneService"     label="Phone Service"      icon={Phone}       options={yesNo}      register={register} name="PhoneService" />
        <SelectField id="MultipleLines"    label="Multiple Lines"     icon={Phone}       options={yesNoPhone}  register={register} name="MultipleLines" />
        <SelectField id="InternetService"  label="Internet Service"   icon={Wifi}        options={['DSL','Fiber optic','No']} register={register} name="InternetService" />
        <SelectField id="OnlineSecurity"   label="Online Security"    icon={Shield}      options={yesNoNet}   register={register} name="OnlineSecurity" />
        <SelectField id="OnlineBackup"     label="Online Backup"      icon={Cloud}       options={yesNoNet}   register={register} name="OnlineBackup" />
        <SelectField id="DeviceProtection" label="Device Protection"  icon={Server}      options={yesNoNet}   register={register} name="DeviceProtection" />
        <SelectField id="TechSupport"      label="Tech Support"       icon={Headphones}  options={yesNoNet}   register={register} name="TechSupport" />
        <SelectField id="StreamingTV"      label="Streaming TV"       icon={Tv}          options={yesNoNet}   register={register} name="StreamingTV" />
        <SelectField id="StreamingMovies"  label="Streaming Movies"   icon={Monitor}     options={yesNoNet}   register={register} name="StreamingMovies" />
      </div>

      <div className="mt-5 p-3.5 rounded-xl bg-amber-50/60 border border-amber-100 text-amber-700 text-xs flex gap-2">
        <span className="font-bold shrink-0">⚠️</span>
        <span>Fiber optic users without security add-ons are statistically the highest-risk segment for churn.</span>
      </div>
    </div>
  )
}

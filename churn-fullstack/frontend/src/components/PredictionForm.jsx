import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Loader2, ActivitySquare } from 'lucide-react';

// ─── Form fields mapped EXACTLY to each model's trained schema columns ─────
const domainSchemas = {
  // Schema: ["SeniorCitizen","tenure","MonthlyCharges","TotalCharges",...]
  telecom: [
    { name: 'tenure',         label: 'Tenure (Months)',    type: 'number' },
    { name: 'MonthlyCharges', label: 'Monthly Charges ($)', type: 'number' },
    { name: 'TotalCharges',   label: 'Total Charges ($)',   type: 'number' },
    { name: 'SeniorCitizen',  label: 'Senior Citizen',      type: 'select', options: ['0','1'] },
    { name: 'Contract',       label: 'Contract Type',        type: 'select', options: ['Month-to-month','One year','Two year'] },
    { name: 'InternetService',label: 'Internet Service',     type: 'select', options: ['DSL','Fiber optic','No'] },
    { name: 'TechSupport',    label: 'Tech Support',         type: 'select', options: ['Yes','No','No internet service'] },
    { name: 'PaymentMethod',  label: 'Payment Method',       type: 'select', options: ['Electronic check','Mailed check','Bank transfer (automatic)','Credit card (automatic)'] },
  ],
  // Schema: ["seats","is_trial","churn_flag","ticket_count","usage_count","billing_frequency_monthly"]
  saas: [
    { name: 'seats',                      label: 'Number of Seats',          type: 'number' },
    { name: 'ticket_count',               label: 'Support Tickets (total)',   type: 'number' },
    { name: 'usage_count',                label: 'Feature Usage Count',       type: 'number' },
    { name: 'churn_flag',                 label: 'Previous Churn Flag (0/1)', type: 'select', options: ['0','1'] },
    { name: 'is_trial',                   label: 'Is Trial Account',          type: 'select', options: ['0','1'] },
    { name: 'billing_frequency_monthly',  label: 'Monthly Billing?',          type: 'select', options: ['0','1'] },
  ],
  // Schema: ["Tenure","WarehouseToHome","HourSpendOnApp","NumberOfDeviceRegistered","SatisfactionScore","NumberOfAddress","Complain"]
  ecommerce: [
    { name: 'Tenure',                    label: 'Customer Tenure (months)',  type: 'number' },
    { name: 'WarehouseToHome',           label: 'Warehouse to Home (km)',    type: 'number' },
    { name: 'HourSpendOnApp',            label: 'Hours Spent on App',        type: 'number' },
    { name: 'NumberOfDeviceRegistered',  label: 'Devices Registered',        type: 'number' },
    { name: 'SatisfactionScore',         label: 'Satisfaction Score (1-5)',  type: 'number' },
    { name: 'NumberOfAddress',           label: 'Number of Addresses',       type: 'number' },
    { name: 'Complain',                  label: 'Has Complained? (0/1)',     type: 'select', options: ['0','1'] },
  ],
  // Schema: ["loan_amnt","int_rate","installment","annual_inc","dti","open_acc","pub_rec"]
  neobanking: [
    { name: 'loan_amnt',    label: 'Loan Amount ($)',         type: 'number' },
    { name: 'int_rate',     label: 'Interest Rate (%)',        type: 'number' },
    { name: 'installment',  label: 'Monthly Installment ($)', type: 'number' },
    { name: 'annual_inc',   label: 'Annual Income ($)',        type: 'number' },
    { name: 'dti',          label: 'Debt-to-Income Ratio',    type: 'number' },
    { name: 'open_acc',     label: 'Open Credit Accounts',    type: 'number' },
    { name: 'pub_rec',      label: 'Public Records (derog.)', type: 'number' },
  ],
  // Schema: ["age","watch_hours","last_login_days","monthly_fee","number_of_profiles","avg_watch_time_per_day"]
  media: [
    { name: 'age',                   label: 'Customer Age',                 type: 'number' },
    { name: 'watch_hours',           label: 'Total Watch Hours (monthly)',  type: 'number' },
    { name: 'last_login_days',       label: 'Days Since Last Login',        type: 'number' },
    { name: 'monthly_fee',           label: 'Monthly Fee ($)',               type: 'number' },
    { name: 'number_of_profiles',    label: 'Number of Profiles',           type: 'number' },
    { name: 'avg_watch_time_per_day',label: 'Avg Watch Time/Day (hrs)',     type: 'number' },
  ],
  // Schema: ["gender","Near_Location","Partner","Promo_friends","Phone","Contract_period","Group_visits","Age","Avg_additional_charges_total","Month_to_end_contract","Lifetime","Avg_class_frequency_total","Avg_class_frequency_current_month"]
  fitness: [
    { name: 'Age',                           label: 'Age',                              type: 'number' },
    { name: 'Lifetime',                      label: 'Membership Lifetime (months)',     type: 'number' },
    { name: 'Contract_period',               label: 'Contract Period (months)',         type: 'number' },
    { name: 'Month_to_end_contract',         label: 'Months to Contract End',           type: 'number' },
    { name: 'Avg_class_frequency_total',     label: 'Avg Class Frequency (overall)',    type: 'number' },
    { name: 'Avg_class_frequency_current_month', label: 'Avg Class Freq (this month)', type: 'number' },
    { name: 'Avg_additional_charges_total',  label: 'Avg Extra Charges ($)',            type: 'number' },
    { name: 'Near_Location',                 label: 'Near Gym Location?',               type: 'select', options: ['0','1'] },
    { name: 'Partner',                       label: 'Has Partner?',                     type: 'select', options: ['0','1'] },
    { name: 'Promo_friends',                 label: 'Joined via Promo/Friends?',        type: 'select', options: ['0','1'] },
    { name: 'Phone',                         label: 'Phone Provided?',                  type: 'select', options: ['0','1'] },
    { name: 'Group_visits',                  label: 'Group Visits?',                    type: 'select', options: ['0','1'] },
    { name: 'gender',                        label: 'Gender',                           type: 'select', options: ['0','1'] },
  ],
  // Schema: ["cons_12m","cons_last_month","forecast_cons_12m","tenure","months_activ","months_to_end","net_margin",...(energy pricing)]
  utilities: [
    { name: 'cons_12m',            label: 'Consumption Last 12m (kWh)', type: 'number' },
    { name: 'cons_last_month',     label: 'Last Month Consumption',      type: 'number' },
    { name: 'forecast_cons_12m',   label: 'Forecast Consumption 12m',   type: 'number' },
    { name: 'net_margin',          label: 'Net Margin',                  type: 'number' },
    { name: 'tenure',              label: 'Tenure (months)',              type: 'number' },
    { name: 'months_activ',        label: 'Months Active',               type: 'number' },
    { name: 'months_to_end',       label: 'Months to Contract End',      type: 'number' },
    { name: 'pow_max',             label: 'Max Power (kW)',               type: 'number' },
    { name: 'has_gas',             label: 'Has Gas Service? (0/1)',       type: 'select', options: ['0','1'] },
  ],
};

export default function PredictionForm({ activeDomain, onSubmit, isLoading, apiError }) {
    const { register, handleSubmit, reset } = useForm();

    useEffect(() => {
        reset();
    }, [activeDomain, reset]);

    const handleFormSubmit = (data) => {
        onSubmit({ ...data, domain: activeDomain });
    };

    const schema = domainSchemas[activeDomain];

    if (!schema) {
        return (
            <div className="p-12 text-center bg-slate-50 border border-slate-200 rounded-2xl text-slate-500 mt-6 shadow-sm">
                <p>Please select a valid domain to configure the predictor.</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="bg-white border border-slate-200 rounded-2xl p-6 mt-6 shadow-sm">
            <h3 className="text-xl font-bold mb-6 text-slate-800 capitalize">{activeDomain} Data Entry</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {schema.map(field => (
                    <div key={field.name} className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-slate-700">
                            {field.label}
                        </label>
                        {field.type === 'select' ? (
                            <select 
                                {...register(field.name, { required: true })}
                                className="bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"
                            >
                                <option value="">Select...</option>
                                {field.options.map(opt => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        ) : (
                            <input 
                                type={field.type}
                                step={field.type === 'number' ? 'any' : undefined}
                                {...register(field.name, { required: true })}
                                className="bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"
                            />
                        )}
                    </div>
                ))}
            </div>

            {apiError && (
                <div className="mt-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2 shadow-sm">
                    <ActivitySquare size={16} className="mt-0.5 shrink-0" />
                    <span>{apiError}</span>
                </div>
            )}

            <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                <button 
                    type="submit" 
                    disabled={isLoading} 
                    className="px-6 py-2.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-sm"
                >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                    {isLoading ? 'Analyzing…' : '🔍 Predict Churn Risk'}
                </button>
            </div>
        </form>
    );
}

import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, AlertTriangle, Activity, CreditCard, Calendar, Mail, Gift, TrendingUp, TrendingDown } from 'lucide-react';

export default function CustomerDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    // Simulated Fetch Data based on URL ID
    const customer = {
        id: id || 'CUST-8492-X',
        churnRisk: 'High Risk',
        probability: '75%',
        metrics: {
            tenure: '12 Months',
            contract: 'Month-to-month',
            monthlyCharges: 89.50,
            paymentMethod: 'Electronic check',
            paperlessBilling: 'Yes',
            internetService: 'Fiber optic'
        }
    };

    // Simulated Explainable AI (SHAP) Drivers
    const shapDrivers = [
        { label: 'Month-to-month contract', impact: 15, type: 'danger' },
        { label: 'High Monthly Charges', impact: 12, type: 'danger' },
        { label: 'Fiber Optic Service', impact: 8, type: 'danger' },
        { label: 'Electronic Check Payment', impact: 5, type: 'danger' },
        { label: 'Paperless Billing', impact: -3, type: 'success' },
        { label: 'Tenure > 10 Months', impact: -5, type: 'success' },
    ];

    return (
        <div className="min-h-screen bg-transparent text-slate-800 p-8 pt-10">
            <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">

                {/* ── Header ── */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <button 
                            onClick={() => navigate('/history')}
                            className="p-2.5 rounded-full bg-white text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors border border-slate-200 shadow-sm"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
                                <User className="w-8 h-8 text-indigo-500" />
                                Customer {customer.id}
                            </h1>
                            <p className="text-slate-500 mt-1">Deep-dive algorithmic analysis and driver explanation.</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3 bg-white p-3 pr-6 border border-slate-200 rounded-full shadow-sm">
                        <div className="bg-red-500/20 p-2 rounded-full">
                            <AlertTriangle className="w-6 h-6 text-red-500" />
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 font-medium">AI Churn Prediction</p>
                            <p className="text-lg font-bold text-red-600 leading-tight">
                                {customer.churnRisk} ({customer.probability})
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── 2-Column Grid ── */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* LEFT COLUMN: Customer Profile Raw Data */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-6">
                                <Activity className="w-5 h-5 text-indigo-400" />
                                Feature Payload
                            </h2>
                            <ul className="space-y-4">
                                <li className="flex justify-between items-center py-3 border-b border-slate-100">
                                    <div className="flex items-center gap-3 text-slate-400">
                                        <Calendar className="w-4 h-4 text-slate-500" />
                                        <span className="text-sm">Tenure</span>
                                    </div>
                                    <span className="font-medium text-slate-800">{customer.metrics.tenure}</span>
                                </li>
                                <li className="flex justify-between items-center py-3 border-b border-slate-100">
                                    <div className="flex items-center gap-3 text-slate-400">
                                        <CreditCard className="w-4 h-4 text-slate-500" />
                                        <span className="text-sm">Contract</span>
                                    </div>
                                    <span className="font-medium text-slate-800">{customer.metrics.contract}</span>
                                </li>
                                <li className="flex justify-between items-center py-3 border-b border-slate-100">
                                    <div className="flex items-center gap-3 text-slate-400">
                                        <Activity className="w-4 h-4 text-slate-500" />
                                        <span className="text-sm">Monthly Charges</span>
                                    </div>
                                    <span className="font-medium text-slate-800">₹{customer.metrics.monthlyCharges.toFixed(2)}</span>
                                </li>
                                <li className="flex justify-between items-center py-3 border-b border-slate-100">
                                    <div className="flex items-center gap-3 text-slate-400">
                                        <User className="w-4 h-4 text-slate-500" />
                                        <span className="text-sm">Payment Method</span>
                                    </div>
                                    <span className="font-medium text-slate-800">{customer.metrics.paymentMethod}</span>
                                </li>
                                <li className="flex justify-between items-center py-3">
                                    <div className="flex items-center gap-3 text-slate-400">
                                        <Mail className="w-4 h-4 text-slate-500" />
                                        <span className="text-sm">Paperless Billing</span>
                                    </div>
                                    <span className="font-medium text-slate-800">{customer.metrics.paperlessBilling}</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: AI Explainability (SHAP) */}
                    <div className="lg:col-span-8 space-y-6">
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-full flex flex-col">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                        Top Risk Drivers
                                    </h2>
                                    <p className="text-sm text-slate-500 mt-1">Simulated SHAP value breakdown impacting the prediction.</p>
                                </div>
                            </div>

                            <div className="flex-1 space-y-5">
                                {shapDrivers.map((driver, index) => {
                                    const isDanger = driver.type === 'danger';
                                    const barWidth = Math.abs(driver.impact) * 4; // Visual multiplier
                                    return (
                                        <div key={index} className="flex items-center gap-4">
                                            <div className="w-48 flex-shrink-0 flex items-center gap-2">
                                                {isDanger ? (
                                                    <TrendingUp className="w-4 h-4 text-red-500" />
                                                ) : (
                                                    <TrendingDown className="w-4 h-4 text-emerald-500" />
                                                )}
                                                <span className="text-sm text-slate-700 truncate" title={driver.label}>
                                                    {driver.label}
                                                </span>
                                            </div>
                                            
                                            {/* Waterfall Visuals */}
                                            <div className="flex-1 flex items-center">
                                                <div className="w-1/2 flex justify-end border-r border-slate-200 pr-2">
                                                    {!isDanger && (
                                                        <div 
                                                            className="h-3 bg-emerald-500/80 rounded-l-sm" 
                                                            style={{ width: `${barWidth}%` }}
                                                        ></div>
                                                    )}
                                                </div>
                                                <div className="w-1/2 flex justify-start border-l border-slate-200 pl-2">
                                                    {isDanger && (
                                                        <div 
                                                            className="h-3 bg-red-500/80 rounded-r-sm shadow-[0_0_8px_rgba(239,68,68,0.4)]" 
                                                            style={{ width: `${barWidth}%` }}
                                                        ></div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="w-16 flex-shrink-0 text-right">
                                                <span className={`text-sm font-bold ${isDanger ? 'text-red-600' : 'text-emerald-600'}`}>
                                                    {driver.impact > 0 ? '+' : ''}{driver.impact}%
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Action Bar */}
                            <div className="mt-8 pt-6 border-t border-slate-100">
                                <p className="text-sm text-slate-500 mb-4 uppercase tracking-wider font-semibold">Trigger Retention Workflow</p>
                                <div className="flex items-center gap-4">
                                    <button className="flex items-center justify-center gap-2 flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-6 rounded-xl transition-colors shadow-lg shadow-indigo-500/20">
                                        <Gift className="w-5 h-5" />
                                        Send Discount Offer
                                    </button>
                                    <button className="flex items-center justify-center gap-2 flex-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium py-3 px-6 rounded-xl shadow-sm transition-colors">
                                        <Mail className="w-5 h-5" />
                                        Schedule Support Call
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

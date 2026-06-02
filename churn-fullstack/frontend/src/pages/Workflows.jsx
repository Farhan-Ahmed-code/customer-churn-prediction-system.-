import { useState, useEffect } from 'react';
import axios from 'axios';
import { Settings, Plus, Filter, Zap, CheckCircle, X, Network, Power, Loader2 } from 'lucide-react';

export default function Workflows() {
    const [showBuilder, setShowBuilder] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const [mockRules, setMockRules] = useState([]);
    const [isLoadingRules, setIsLoadingRules] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // -- Fetch Rules from MongoDB --
    useEffect(() => {
        const fetchRules = async () => {
            try {
                const response = await axios.get('https://customer-churn-prediction-system-wc78.onrender.com/api/workflows');
                const workflows = response.data.workflows.map(wf => ({
                    id: wf._id,
                    name: wf.name,
                    condition: `${wf.trigger.field} ${wf.trigger.operator} ${wf.trigger.value}`,
                    action: wf.action.type,
                    active: wf.isActive
                }));
                setMockRules(workflows);
            } catch (err) {
                console.error('Fetch workflows failed:', err);
            } finally {
                setIsLoadingRules(false);
            }
        };
        fetchRules();
    }, []);

    const toggleRuleActive = (id) => {
        setMockRules(mockRules.map(rule => 
            rule.id === id ? { ...rule, active: !rule.active } : rule
        ));
    };

    // -- Save Rule to MongoDB --
    const handleSaveRule = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        
        try {
            // Simplified mock payload extraction for demo form structure
            const payload = {
                name: 'Custom User Automation',
                trigger: { field: 'Risk Score', operator: '>', value: '75%' },
                action: { type: 'Send Email', config: 'Promo Template' },
                isActive: true
            };

            const response = await axios.post('https://customer-churn-prediction-system-wc78.onrender.com/api/workflows', payload);
            
            // Push into local state to emulate realtime reload
            const newWf = response.data;
            setMockRules([{
                id: newWf._id,
                name: newWf.name,
                condition: `${newWf.trigger.field} ${newWf.trigger.operator} ${newWf.trigger.value}`,
                action: newWf.action.type,
                active: newWf.isActive
            }, ...mockRules]);

            setToastMessage('Automation rule successfully deployed!');
            setTimeout(() => {
                setToastMessage('');
                setShowBuilder(false);
            }, 3000);
        } catch (err) {
            console.error('Failed to deploy rule:', err);
            alert('Failed to deploy rule. Check server console.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-transparent text-slate-800 p-8 pt-10">
            <div className="max-w-5xl mx-auto space-y-8 animate-fade-in relative">

                {/* ── Toast Notification ── */}
                {toastMessage && (
                    <div className="fixed top-8 right-8 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-xl flex items-center gap-3 shadow-lg z-50 animate-slide-up">
                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                        <span className="font-medium text-sm">{toastMessage}</span>
                    </div>
                )}

                {/* ── Header ── */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-800 flex items-center gap-3">
                            <Network className="w-8 h-8 text-indigo-500" />
                            Automation Workflows
                        </h1>
                        <p className="text-slate-500 mt-1">Design active IF/THEN logical sequences triggered by core ML outputs.</p>
                    </div>
                    {!showBuilder && (
                        <button 
                            onClick={() => setShowBuilder(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-6 rounded-xl transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2"
                        >
                            <Plus className="w-5 h-5" />
                            Create Rule
                        </button>
                    )}
                </div>

                {/* ── Active Rules Grid ── */}
                {!showBuilder ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                        {mockRules.map((rule) => (
                            <div key={rule.id} className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 relative overflow-hidden transition-all duration-300 hover:border-slate-300">
                                <div className="flex justify-between items-start mb-6">
                                    <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                                        <Settings className="w-5 h-5 text-slate-400" />
                                        {rule.name}
                                    </h3>
                                    <button 
                                        onClick={() => toggleRuleActive(rule.id)}
                                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors ${
                                            rule.active 
                                                ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' 
                                                : 'bg-slate-50 text-slate-500 border border-slate-200'
                                        }`}
                                    >
                                        <Power className="w-3.5 h-3.5" />
                                        {rule.active ? 'Active' : 'Inactive'}
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    {/* IF Badge */}
                                    <div className="flex items-center gap-3">
                                        <div className="bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold px-3 py-1.5 rounded-lg w-16 text-center">IF</div>
                                        <span className="text-sm font-medium text-slate-700">{rule.condition}</span>
                                    </div>
                                    {/* THEN Badge */}
                                    <div className="flex items-center gap-3">
                                        <div className="bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold px-3 py-1.5 rounded-lg w-16 text-center">THEN</div>
                                        <span className="text-sm font-medium text-slate-700">{rule.action}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    /* ── Interactive Rule Builder ── */
                    <div className="animate-slide-up bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
                        <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-100">
                            <h2 className="text-xl font-bold text-slate-800">Establish Logic Pathway</h2>
                            <button 
                                onClick={() => setShowBuilder(false)}
                                className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSaveRule} className="space-y-8">
                            
                            {/* IF Condition Block */}
                            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 relative">
                                <div className="absolute -left-3 -top-3 bg-indigo-600 border-4 border-white rounded-full p-2">
                                    <Filter className="w-5 h-5 text-white" />
                                </div>
                                <h3 className="text-lg font-semibold text-slate-800 mb-4 ml-6 uppercase tracking-wider text-sm">Condition Trigger (IF)</h3>
                                
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-400 ml-1">Target Field</label>
                                        <select className="w-full bg-white border border-slate-300 shadow-sm text-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors">
                                            <option>Churn Risk Score</option>
                                            <option>Account Tenure (Months)</option>
                                            <option>Monthly Charges</option>
                                            <option>Contract Type</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-400 ml-1">Operator</label>
                                        <select className="w-full bg-white border border-slate-300 shadow-sm text-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors">
                                            <option>Greater than (&gt;)</option>
                                            <option>Less than (&lt;)</option>
                                            <option>Equals (=)</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-400 ml-1">Threshold Value</label>
                                        <input 
                                            type="text" 
                                            placeholder="e.g. 75%" 
                                            className="w-full bg-white border border-slate-300 shadow-sm text-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* THEN Action Block */}
                            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 relative">
                                <div className="absolute -left-3 -top-3 bg-amber-500 border-4 border-white rounded-full p-2">
                                    <Zap className="w-5 h-5 text-white" />
                                </div>
                                <h3 className="text-lg font-semibold text-slate-800 mb-4 ml-6 uppercase tracking-wider text-sm">Target Action (THEN)</h3>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-400 ml-1">Action Type</label>
                                        <select className="w-full bg-white border border-slate-300 shadow-sm text-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors">
                                            <option>Send Email Sequence</option>
                                            <option>Trigger Internal Webhook</option>
                                            <option>Apply VIP Database Tag</option>
                                            <option>Schedule Retention Call</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-400 ml-1">Execution Template</label>
                                        <input 
                                            type="text" 
                                            placeholder="e.g. 'High Risk Promo Plan A'" 
                                            className="w-full bg-white border border-slate-300 shadow-sm text-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Final Save */}
                            <div className="pt-4 flex justify-end gap-4">
                                <button 
                                    type="button" 
                                    onClick={() => setShowBuilder(false)}
                                    className="px-6 py-3 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-800 shadow-sm transition-colors"
                                >
                                    Discard Setup
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={isSaving}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-8 rounded-xl transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2 disabled:opacity-50"
                                >
                                    {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                                    Save Automation
                                </button>
                            </div>

                        </form>
                    </div>
                )}

            </div>
        </div>
    );
}

import { useState, useContext, useEffect } from 'react'
import { apiClient } from '../services/api'
import { Megaphone, Save, Wifi, Layers, CheckCircle2, Clock, Tag } from 'lucide-react'
import { AuthContext } from '../contexts/AuthContext'

function TopHeader() {
    const { user } = useContext(AuthContext)
    return (
        <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
            <div>
                <span className="text-base font-bold text-slate-900 tracking-tight">ChurnSense</span>
                <span className="text-xs text-slate-400 font-semibold ml-2 uppercase tracking-widest">Enterprise Edition</span>
            </div>
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                    <Wifi size={11} className="animate-pulse" />
                    System Online
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full">
                    <Layers size={11} />
                    Multi-Domain
                </div>
                {user?.domain && (
                    <div className="text-xs text-slate-400 bg-slate-50 border border-slate-200 px-3 py-1 rounded-full capitalize">
                        {user.domain}
                    </div>
                )}
            </div>
        </div>
    )
}

export default function WinBackCampaigns() {
    const [formData, setFormData] = useState({
        triggerDelay: '7 Days after Churn',
        segmentReason: 'All',
        emailBody: '',
        couponCode: ''
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);
    const [campaigns, setCampaigns] = useState([]);

    useEffect(() => {
        const fetchCampaigns = async () => {
            try {
                const res = await apiClient.get('/campaigns');
                setCampaigns(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchCampaigns();
    }, [success]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            await apiClient.post('/campaigns', formData);
            setSuccess(true);
            setFormData({ ...formData, emailBody: '', couponCode: '' });
        } catch (err) {
            setError(err.response?.data?.error || err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-slate-50">
            <TopHeader />
            <main className="flex-1 p-8 overflow-auto">
                <div className="max-w-5xl mx-auto animate-in fade-in duration-300">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                            <Megaphone className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-slate-800">Win-Back Campaigns</h1>
                            <p className="text-sm text-slate-500 mt-0.5">Configure automated email sequences for churned customers.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Form Section */}
                        <div className="lg:col-span-2 space-y-6">
                            <form onSubmit={handleSubmit} className="bg-white border border-slate-200 shadow-sm rounded-xl p-6">
                                <h3 className="text-slate-800 font-semibold mb-6 flex items-center gap-2">
                                    Create New Campaign
                                </h3>

                                {error && (
                                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mb-6 text-sm">
                                        {error}
                                    </div>
                                )}
                                
                                {success && (
                                    <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-lg mb-6 text-sm flex items-center gap-2">
                                        <CheckCircle2 className="w-4 h-4" />
                                        Campaign successfully activated!
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Trigger Delay</label>
                                        <select 
                                            name="triggerDelay"
                                            value={formData.triggerDelay}
                                            onChange={handleChange}
                                            className="w-full bg-white border border-slate-300 text-slate-800 shadow-sm rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            <option value="7 Days after Churn">7 Days after Churn</option>
                                            <option value="14 Days after Churn">14 Days after Churn</option>
                                            <option value="30 Days after Churn">30 Days after Churn</option>
                                            <option value="60 Days after Churn">60 Days after Churn</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Segment by Reason</label>
                                        <select 
                                            name="segmentReason"
                                            value={formData.segmentReason}
                                            onChange={handleChange}
                                            className="w-full bg-white border border-slate-300 text-slate-800 shadow-sm rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            <option value="All">All Reasons</option>
                                            <option value="Pricing">Pricing / Too Expensive</option>
                                            <option value="Bugs/UX">Bugs / Poor UX</option>
                                            <option value="Missing Features">Missing Features</option>
                                            <option value="Customer Support">Poor Support</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Email Body</label>
                                    <textarea 
                                        name="emailBody"
                                        value={formData.emailBody}
                                        onChange={handleChange}
                                        placeholder="Hi there, we noticed you left us..."
                                        rows={5}
                                        required
                                        className="w-full bg-white border border-slate-300 text-slate-800 shadow-sm rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                    />
                                    <p className="text-xs text-slate-500 mt-2">Use {'{{name}}'} to personalize the greeting.</p>
                                </div>

                                <div className="mb-8">
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Stripe Coupon Code (Optional)</label>
                                    <input 
                                        type="text"
                                        name="couponCode"
                                        value={formData.couponCode}
                                        onChange={handleChange}
                                        placeholder="e.g. COMEBACK15"
                                        className="w-full md:w-1/2 bg-white border border-slate-300 text-slate-800 shadow-sm rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>

                                <button 
                                    type="submit"
                                    disabled={loading}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50"
                                >
                                    <Save className="w-4 h-4" />
                                    {loading ? 'Saving...' : 'Save Campaign'}
                                </button>
                            </form>
                        </div>

                        {/* Active Campaigns List */}
                        <div className="space-y-4">
                            <h3 className="text-slate-800 font-semibold mb-4 px-1">Active Campaigns</h3>
                            {campaigns.length === 0 ? (
                                <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-6 text-center">
                                    <p className="text-slate-500 text-sm">No campaigns active yet.</p>
                                </div>
                            ) : (
                                campaigns.map((camp) => (
                                    <div key={camp._id} className="bg-white border border-slate-200 shadow-sm rounded-xl p-5 hover:border-slate-300 transition-colors">
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded">Active</span>
                                            <span className="text-xs text-slate-500">{new Date(camp.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <div className="space-y-2 mb-3">
                                            <div className="flex items-center gap-2 text-sm text-slate-700">
                                                <Clock className="w-4 h-4 text-slate-500" />
                                                {camp.triggerDelay}
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-slate-700">
                                                <Tag className="w-4 h-4 text-slate-500" />
                                                Segment: {camp.segmentReason}
                                            </div>
                                        </div>
                                        <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200 line-clamp-2">
                                            "{camp.emailBody}"
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                </div>
            </main>
        </div>
    )
}

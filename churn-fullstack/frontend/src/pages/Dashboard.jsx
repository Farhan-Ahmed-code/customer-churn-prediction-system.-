import { useState, useEffect, useContext } from 'react'
import axios from 'axios'
import Header from '../components/Header'
import ResultCard from '../components/ResultCard'
import PredictionForm from '../components/PredictionForm'
import Upload from './Upload'
import { Activity, TrendingUp, ShieldCheck, Database, Cloud, Percent, ShieldAlert } from 'lucide-react'
import { AuthContext } from '../contexts/AuthContext'
import { apiClient } from '../services/api'
import { 
    ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    BarChart, Bar, Cell 
} from 'recharts'

function AnalyticsStats() {
    const [overview, setOverview] = useState({ totalPredictions: 0, highRiskCount: 0, avgChurnProbability: 0, retainedCount: 0 })
    const [trend, setTrend] = useState([])
    const [byDomain, setByDomain] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [overviewRes, trendRes, domainRes] = await Promise.all([
                    apiClient.get('/stats/overview'),
                    apiClient.get('/stats/trend'),
                    apiClient.get('/stats/by-domain')
                ])
                setOverview(overviewRes.data)
                setTrend(trendRes.data)
                setByDomain(domainRes.data)
            } catch (err) {
                console.error(err)
                setError('Failed to load real-time database statistics')
            } finally {
                setLoading(false)
            }
        }
        fetchStats()
    }, [])

    if (error) {
        return (
            <div className="mb-8 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                ⚠️ {error}. Please verify the backend connection.
            </div>
        )
    }

    if (loading) {
        return (
            <div className="space-y-6 mb-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-28 bg-white shadow-sm border border-slate-100 rounded-2xl"></div>
                    ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
                    <div className="h-80 bg-white border border-slate-100 rounded-2xl"></div>
                    <div className="h-80 bg-white border border-slate-100 rounded-2xl"></div>
                </div>
            </div>
        )
    }

    const safeRate = overview.totalPredictions > 0 
        ? Math.round(((overview.retainedCount) / overview.totalPredictions) * 100) 
        : 0;

    return (
        <div className="space-y-6 mb-8">
            {/* ── Metric Cards ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-100 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:border-slate-200 transition-all">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-slate-500 text-sm font-medium">Total Predictions</span>
                        <Activity className="w-5 h-5 text-indigo-500" />
                    </div>
                    <div className="text-3xl font-extrabold text-slate-800 tracking-tight">{overview.totalPredictions}</div>
                </div>
                
                <div className="bg-white border border-slate-100 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:border-slate-200 transition-all">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-slate-500 text-sm font-medium">High Risk</span>
                        <ShieldAlert className="w-5 h-5 text-red-500" />
                    </div>
                    <div className="text-3xl font-extrabold text-slate-800 tracking-tight">{overview.highRiskCount}</div>
                </div>

                <div className="bg-white border border-slate-100 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:border-slate-200 transition-all">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-slate-500 text-sm font-medium">Avg Churn Risk</span>
                        <Percent className="w-5 h-5 text-amber-500" />
                    </div>
                    <div className="text-3xl font-extrabold text-slate-800 tracking-tight">{overview.avgChurnProbability}%</div>
                </div>
                
                <div className="bg-white border border-slate-100 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:border-slate-200 transition-all">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-slate-500 text-sm font-medium">Safe Rate</span>
                        <ShieldCheck className="w-5 h-5 text-emerald-500" />
                    </div>
                    <div className="text-3xl font-extrabold text-slate-800 tracking-tight">{safeRate}%</div>
                </div>
            </div>

            {/* ── Visual Analytics (Recharts) ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 30-Day Trend */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                    <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-indigo-500" />
                        Prediction Volume Trend (30 Days)
                    </h3>
                    <div className="w-full h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trend} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => val.substring(5)} />
                                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }} labelStyle={{ fontWeight: 'bold', color: '#1e293b' }} />
                                <Legend verticalAlign="top" height={36} iconType="circle" />
                                <Line type="monotone" name="Predictions" dataKey="predictions" stroke="#6366f1" strokeWidth={2.5} dot={false} activeDot={{ r: 6 }} />
                                <Line type="monotone" name="High Risk" dataKey="highRisk" stroke="#ef4444" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Domain Breakdown */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                    <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Database className="w-5 h-5 text-indigo-500" />
                        Industry Domain Risk Profile
                    </h3>
                    <div className="w-full h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={byDomain} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                <XAxis dataKey="domain" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => val.charAt(0).toUpperCase() + val.slice(1)} />
                                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }} labelStyle={{ fontWeight: 'bold', color: '#1e293b' }} />
                                <Legend verticalAlign="top" height={36} iconType="circle" />
                                <Bar name="Scan Volume" dataKey="count" fill="#818cf8" radius={[4, 4, 0, 0]} />
                                <Bar name="Avg Risk %" dataKey="avgRisk" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    )
}

function IntegrationsPlaceholder() {
    const [connectingSource, setConnectingSource] = useState(null);
    const [integrationResult, setIntegrationResult] = useState(null);
    
    // Integration Modal States
    const [showRdsModal, setShowRdsModal] = useState(false);
    const [rdsCredentials, setRdsCredentials] = useState({ host: '', port: '5432', database: '', user: '', password: '' });
    const [showStripeModal, setShowStripeModal] = useState(false);
    const [stripeKey, setStripeKey] = useState('');

    const handleIntegrationConnect = async (source, payload = {}) => {
        setConnectingSource(source);
        setIntegrationResult(null);
        try {
            const { data } = await apiClient.post(`/integrations/${source}`, payload);
            setIntegrationResult(data);
        } catch (error) {
            console.error(`Integration failed for ${source}:`, error);
            setIntegrationResult({ 
                error: true, 
                message: error?.response?.data?.error || `Failed to connect to ${source.toUpperCase()}`
            });
        } finally {
            setConnectingSource(null);
        }
    };

    const handleRdsSubmit = (e) => {
        e.preventDefault();
        setShowRdsModal(false);
        handleIntegrationConnect('rds', rdsCredentials);
    };

    const handleStripeSubmit = (e) => {
        e.preventDefault();
        setShowStripeModal(false);
        handleIntegrationConnect('stripe', { apiKey: stripeKey });
    };

    return (
        <div className="bg-white border border-slate-100 rounded-2xl p-8 mt-6 shadow-sm">
            {!integrationResult && (
                <div className="text-center animate-fade-in">
                    <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Database className="w-8 h-8 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">Connect Your Data Sources</h3>
                    <p className="text-slate-500 mb-8 max-w-md mx-auto">
                        Sync live data directly from your CRM, billing, and database systems for automated real-time predictions.
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 hover:border-slate-300 transition-colors group">
                            <div className="h-10 flex justify-center items-center mb-4 text-indigo-600 group-hover:scale-110 transition-transform">
                                <span className="font-bold text-lg">stripe</span>
                            </div>
                            <button 
                                onClick={() => setShowStripeModal(true)}
                                disabled={connectingSource !== null}
                                className="w-full py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
                            >
                                {connectingSource === 'stripe' ? <><Activity className="w-4 h-4 animate-spin" /> Connecting...</> : 'Connect'}
                            </button>
                        </div>
                        {/* Snowflake Card */}
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 hover:border-slate-300 transition-colors group">
                            <div className="h-10 flex justify-center items-center mb-4 text-blue-600 group-hover:scale-110 transition-transform">
                                <Cloud className="w-8 h-8" />
                            </div>
                            <button 
                                onClick={() => handleIntegrationConnect('snowflake')}
                                disabled={connectingSource !== null}
                                className="w-full py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
                            >
                                {connectingSource === 'snowflake' ? <><Activity className="w-4 h-4 animate-spin" /> Connecting...</> : 'Connect Snowflake'}
                            </button>
                        </div>
                        {/* RDS Card */}
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 hover:border-slate-300 transition-colors group">
                            <div className="h-10 flex justify-center items-center mb-4 text-orange-500 group-hover:scale-110 transition-transform">
                                <Database className="w-8 h-8" />
                            </div>
                            <button 
                                onClick={() => setShowRdsModal(true)}
                                disabled={connectingSource !== null}
                                className="w-full py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
                            >
                                {connectingSource === 'rds' ? <><Activity className="w-4 h-4 animate-spin" /> Connecting...</> : 'Connect AWS RDS'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* RDS Connection Modal */}
            {showRdsModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-md p-6 relative">
                        <button 
                            onClick={() => setShowRdsModal(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
                        >
                            &times;
                        </button>
                        <div className="flex items-center gap-3 mb-4">
                            <Database className="w-6 h-6 text-orange-500" />
                            <h2 className="text-xl font-bold text-slate-800">Connect AWS RDS</h2>
                        </div>
                        <p className="text-sm text-orange-800 mb-6 bg-orange-50 border border-orange-200 p-3 rounded-lg">
                            For security, please use a Read-Only database user.
                        </p>
                        <form onSubmit={handleRdsSubmit} className="space-y-4 text-left">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Host URL</label>
                                <input type="text" required value={rdsCredentials.host} onChange={e => setRdsCredentials({...rdsCredentials, host: e.target.value})} className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" placeholder="e.g. database-1.cluster-xxx.us-east-1.rds.amazonaws.com" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Port</label>
                                    <input type="text" value={rdsCredentials.port} onChange={e => setRdsCredentials({...rdsCredentials, port: e.target.value})} className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" placeholder="5432" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Database</label>
                                    <input type="text" required value={rdsCredentials.database} onChange={e => setRdsCredentials({...rdsCredentials, database: e.target.value})} className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
                                <input type="text" required value={rdsCredentials.user} onChange={e => setRdsCredentials({...rdsCredentials, user: e.target.value})} className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                                <input type="password" required value={rdsCredentials.password} onChange={e => setRdsCredentials({...rdsCredentials, password: e.target.value})} className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
                            </div>
                            <button type="submit" className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg transition-colors">
                                Connect Database
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Stripe Connection Modal */}
            {showStripeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-md p-6 relative">
                        <button 
                            onClick={() => setShowStripeModal(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
                        >
                            &times;
                        </button>
                        <div className="flex items-center gap-3 mb-4">
                            <span className="text-2xl font-bold text-indigo-600">stripe</span>
                            <h2 className="text-xl font-bold text-slate-800 ml-2">Connect Stripe Account</h2>
                        </div>
                        <p className="text-sm text-indigo-800 mb-6 bg-indigo-50 border border-indigo-200 p-3 rounded-lg">
                            We recommend using a <strong>Restricted Key</strong> with Read-Only access to Customers and Subscriptions for security.
                        </p>
                        <form onSubmit={handleStripeSubmit} className="space-y-4 text-left">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Stripe Secret Key</label>
                                <input 
                                    type="password" 
                                    required 
                                    value={stripeKey} 
                                    onChange={e => setStripeKey(e.target.value)} 
                                    className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" 
                                    placeholder="sk_test_..." 
                                />
                            </div>
                            <button type="submit" className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg transition-colors">
                                Authenticate Stripe
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {integrationResult && !integrationResult.error && (
                <div className="animate-slide-up">
                    <div className="flex items-center justify-between mb-6 bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl">
                        <div className="flex items-center gap-3">
                            <ShieldCheck className="w-6 h-6 text-emerald-500" />
                            <div>
                                <h4 className="font-semibold text-emerald-400">{integrationResult.message}</h4>
                                <p className="text-sm text-emerald-500/80">Successfully processed {integrationResult.count} records from {integrationResult.source}.</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => setIntegrationResult(null)}
                            className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg shadow-sm transition-colors"
                        >
                            Clear Results
                        </button>
                    </div>

                    <h4 className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-4">Sample Scored Data</h4>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3">Customer ID</th>
                                    <th className="px-4 py-3">Monthly Charges</th>
                                    <th className="px-4 py-3">Tenure</th>
                                    <th className="px-4 py-3">Prediction</th>
                                    <th className="px-4 py-3">Probability</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {integrationResult.data?.slice(0, 5).map((record, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-3 font-medium text-slate-800">{record.customerData?.id || `CUST-${idx}`}</td>
                                        <td className="px-4 py-3">${record.customerData?.MonthlyCharges || '0.00'}</td>
                                        <td className="px-4 py-3">{record.customerData?.tenure || '0'} months</td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${record.prediction === 'Churn' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                                                {record.prediction}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 font-mono text-xs text-slate-500">{record.probability}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {integrationResult && integrationResult.error && (
                <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center justify-between mt-6">
                    <div className="flex items-center gap-3">
                        <Activity className="w-6 h-6 text-red-500" />
                        <div>
                            <h4 className="font-semibold text-red-400">Integration Error</h4>
                            <p className="text-sm text-red-500/80">{integrationResult.message}</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setIntegrationResult(null)}
                        className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg shadow-sm transition-colors"
                    >
                        Try Again
                    </button>
                </div>
            )}
        </div>
    )
}

export default function Dashboard() {
    const { user } = useContext(AuthContext)
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState(null)
    const [apiError, setApiError] = useState(null)
    const [activeTab, setActiveTab] = useState('single')

    const onSubmit = async (data) => {
        setLoading(true)
        setApiError(null)
        setResult(null)

        // Convert strings to numbers where applicable
        const payload = { ...data };
        for (const key in payload) {
            if (!isNaN(payload[key]) && payload[key].trim() !== '') {
                payload[key] = Number(payload[key]);
            }
        }

        try {
            const { data: res } = await apiClient.post('/predict', payload)
            setResult({ ...res, input: payload })
        } catch (err) {
            console.error('API Error:', err.response || err)
            setApiError(
                err?.response?.data?.detail ||
                err?.response?.data?.error ||
                err?.message ||
                'Could not reach the prediction API. Make sure FastAPI and Node server are running.'
            )
        } finally {
            setLoading(false)
        }
    }

    const reset = () => {
        setResult(null)
        setApiError(null)
    }

    return (
        <div className="min-h-screen bg-transparent text-slate-800">
            <Header />

            <main className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
                {/* ── Analytics Stats Row ── */}
                <AnalyticsStats />

                {/* ── Tab Navigation ── */}
                <div className="flex items-center gap-2 p-1.5 bg-slate-100 border border-slate-200 rounded-xl mb-6 overflow-x-auto w-full max-w-2xl mx-auto shadow-sm">
                    <button 
                        onClick={() => { setActiveTab('single'); reset(); }}
                        className={`flex-1 min-w-[140px] px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                            activeTab === 'single' ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                        }`}
                    >
                        Single Prediction
                    </button>
                    <button 
                        onClick={() => { setActiveTab('batch'); reset(); }}
                        className={`flex-1 min-w-[140px] px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                            activeTab === 'batch' ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                        }`}
                    >
                        Batch Upload
                    </button>
                    <button 
                        onClick={() => { setActiveTab('integrations'); reset(); }}
                        className={`flex-1 min-w-[140px] px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                            activeTab === 'integrations' ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                        }`}
                    >
                        Data Integrations
                    </button>
                </div>

                {/* ── Dynamic Content Rendering ── */}
                {activeTab === 'single' && (
                    result ? (
                        <ResultCard result={result} onReset={reset} />
                    ) : (
                        <PredictionForm 
                            activeDomain={user?.domain || 'telecom'} 
                            onSubmit={onSubmit} 
                            isLoading={loading} 
                            apiError={apiError} 
                        />
                    )
                )}

                {activeTab === 'batch' && <Upload />}
                
                {activeTab === 'integrations' && <IntegrationsPlaceholder />}

            </main>
        </div>
    )
}

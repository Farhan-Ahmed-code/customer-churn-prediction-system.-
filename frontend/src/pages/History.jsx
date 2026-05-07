import { useState, useEffect } from 'react';
import axios from 'axios';
import { History as HistoryIcon, AlertCircle } from 'lucide-react';

export default function History() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/history');
                // The BFF returns { count, history: [...] }
                setHistory(response.data.history || []);
            } catch (err) {
                setError(err?.response?.data?.error || err.message || 'Failed to fetch prediction history.');
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, []);

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="p-8 max-w-6xl mx-auto min-h-screen bg-[#0B1120]">
            <div className="mb-8">
                <h1 className="text-3xl font-semibold text-slate-100 flex items-center gap-3">
                    <HistoryIcon className="w-8 h-8 text-indigo-500" />
                    Prediction History
                </h1>
                <p className="text-slate-400 mt-2">
                    Review past customer churn predictions and form inputs evaluated by the ML model.
                </p>
            </div>

            {/* Error State */}
            {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <div>
                        <h3 className="text-sm font-medium text-red-500">Error Loading Data</h3>
                        <p className="text-sm text-red-400 mt-1">{error}</p>
                    </div>
                </div>
            )}

            {/* Loading State Skeleton */}
            {loading ? (
                <div className="space-y-4 py-8 animate-pulse w-full">
                    {/* Header Skeleton */}
                    <div className="h-12 w-full bg-slate-800/40 rounded-t-2xl border border-slate-700/50 mb-2"></div>
                    {/* Rows Skeleton */}
                    {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="h-16 w-full bg-slate-800/30 rounded-xl border border-slate-700/50"></div>
                    ))}
                </div>
            ) : history.length === 0 && !error ? (
                /* Empty State */
                <div className="flex flex-col items-center justify-center py-24 bg-slate-800/30 border border-slate-700/50 rounded-2xl w-full">
                    <HistoryIcon className="w-12 h-12 text-slate-500 mb-4 opacity-50" />
                    <h3 className="text-lg font-medium text-slate-200">No predictions found yet</h3>
                    <p className="text-slate-400 text-sm mt-1 mb-6">Submit your first prediction on the dashboard to see it here.</p>
                </div>
            ) : history.length > 0 ? (
                /* Data Table */
                <div className="overflow-x-auto bg-slate-800/30 border border-slate-700 rounded-2xl shadow-xl animate-fade-in">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-800/80 text-slate-300 border-b border-slate-700">
                            <tr>
                                <th className="px-6 py-4 font-semibold rounded-tl-2xl">Date Evaluated</th>
                                <th className="px-6 py-4 font-semibold">Tenure</th>
                                <th className="px-6 py-4 font-semibold">Contract</th>
                                <th className="px-6 py-4 font-semibold">Monthly Charges</th>
                                <th className="px-6 py-4 font-semibold">AI Prediction</th>
                                <th className="px-6 py-4 font-semibold rounded-tr-2xl">Probability</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700/50 text-slate-300">
                            {history.map((record) => (
                                <tr key={record._id} className="hover:bg-slate-700/20 transition-colors">
                                    <td className="px-6 py-5 text-slate-400 font-medium">
                                        {formatDate(record.createdAt)}
                                    </td>
                                    <td className="px-6 py-5">
                                        {record.customerData?.tenure} <span className="text-slate-500 text-xs ml-0.5">mos</span>
                                    </td>
                                    <td className="px-6 py-5">
                                        {record.customerData?.Contract}
                                    </td>
                                    <td className="px-6 py-5 font-semibold text-slate-200">
                                        ₹{record.customerData?.MonthlyCharges?.toFixed(2) || '0.00'}
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
                                            record.prediction === 'Churn' 
                                                ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' 
                                                : 'bg-teal-500/10 text-teal-400 border-teal-500/20'
                                        }`}>
                                            {record.prediction === 'Churn' ? 'Warning: Churn' : 'Safe: No Churn'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5 font-mono text-slate-400">
                                        {record.probability}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : null}
        </div>
    );
}

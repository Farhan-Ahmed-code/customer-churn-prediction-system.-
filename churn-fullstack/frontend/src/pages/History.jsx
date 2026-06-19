import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../services/api';
import { History as HistoryIcon, AlertCircle, ChevronLeft, ChevronRight, Eye } from 'lucide-react';

export default function History() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const navigate = useNavigate();

    const ITEMS_PER_PAGE = 10;

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await apiClient.get('/history');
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

    const getRiskDetails = (probabilityStr, detail) => {
        let score = 0;
        if (detail && typeof detail.churn_probability === 'number') {
            score = detail.churn_probability;
        } else if (probabilityStr) {
            score = parseFloat(probabilityStr);
        }

        if (score > 70) {
            return {
                label: 'High Risk',
                badgeClass: 'bg-red-50 text-red-700 border-red-200 shadow-sm',
                score: score
            };
        }
        if (score >= 40) {
            return {
                label: 'Medium Risk',
                badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm',
                score: score
            };
        }
        return {
            label: 'Low Risk',
            badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm',
            score: score
        };
    };

    // Pagination calculations
    const totalPages = Math.ceil(history.length / ITEMS_PER_PAGE);
    const paginatedData = history.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    return (
        <div className="p-8 max-w-6xl mx-auto min-h-screen bg-transparent">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
                    <HistoryIcon className="w-8 h-8 text-indigo-500" />
                    Prediction History
                </h1>
                <p className="text-slate-500 mt-2">
                    Review past customer churn predictions, industry segments, risk parameters, and detail analyses.
                </p>
            </div>

            {/* Error State */}
            {error && (
                <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-start gap-3 shadow-sm">
                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <div>
                        <h3 className="text-sm font-medium text-red-700">Error Loading Data</h3>
                        <p className="text-sm text-red-600 mt-1">{error}</p>
                    </div>
                </div>
            )}

            {/* Loading State Skeleton */}
            {loading ? (
                <div className="space-y-4 py-8 animate-pulse w-full">
                    <div className="h-12 w-full bg-slate-100 rounded-t-2xl border border-slate-200 mb-2"></div>
                    {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="h-16 w-full bg-slate-50 rounded-xl border border-slate-200"></div>
                    ))}
                </div>
            ) : history.length === 0 && !error ? (
                /* Empty State */
                <div className="flex flex-col items-center justify-center py-24 bg-white border border-slate-200 rounded-2xl w-full shadow-sm">
                    <HistoryIcon className="w-12 h-12 text-slate-500 mb-4 opacity-50 animate-bounce" />
                    <h3 className="text-lg font-medium text-slate-800">No predictions found yet</h3>
                    <p className="text-slate-500 text-sm mt-1 mb-6">Submit your first prediction on the dashboard to see it here.</p>
                </div>
            ) : history.length > 0 ? (
                /* Data Table */
                <div className="space-y-4">
                    <div className="overflow-x-auto bg-white border border-slate-100 rounded-2xl shadow-sm animate-fade-in">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-slate-50 text-slate-600 border-b border-slate-100 uppercase text-xs tracking-wider">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">Customer ID</th>
                                    <th className="px-6 py-4 font-semibold">Domain</th>
                                    <th className="px-6 py-4 font-semibold">Churn Risk %</th>
                                    <th className="px-6 py-4 font-semibold">Risk Level</th>
                                    <th className="px-6 py-4 font-semibold">Date Evaluated</th>
                                    <th className="px-6 py-4 font-semibold text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-700">
                                {paginatedData.map((record) => {
                                    const custId = record.customerData?.customerID || record.customerData?.id || record.customerData?.customer_id || record._id;
                                    const rawDomain = record.customerData?.domain || record.domain || 'telecom';
                                    const domainLabel = rawDomain.charAt(0).toUpperCase() + rawDomain.slice(1);
                                    const risk = getRiskDetails(record.probability, record.detail);

                                    return (
                                        <tr key={record._id} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="px-6 py-5 font-semibold text-slate-800">
                                                {custId}
                                            </td>
                                            <td className="px-6 py-5 text-slate-600">
                                                {domainLabel}
                                            </td>
                                            <td className="px-6 py-5 font-mono font-bold text-slate-800">
                                                {risk.score.toFixed(2)}%
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${risk.badgeClass}`}>
                                                    {risk.label}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-slate-500 font-medium">
                                                {formatDate(record.createdAt)}
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <button
                                                    onClick={() => navigate(`/customer/${record._id}`)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:border-indigo-200 bg-white hover:bg-indigo-50/30 text-slate-700 hover:text-indigo-600 text-xs font-bold rounded-xl transition-all shadow-sm active:scale-95"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between border-t border-slate-100 bg-white px-6 py-4 rounded-2xl shadow-sm border border-slate-100">
                            <div className="flex flex-1 justify-between sm:hidden">
                                <button
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Next
                                </button>
                            </div>
                            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-sm text-slate-500 font-semibold">
                                        Showing <span className="font-bold text-slate-700">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to{' '}
                                        <span className="font-bold text-slate-700">
                                            {Math.min(currentPage * ITEMS_PER_PAGE, history.length)}
                                        </span>{' '}
                                        of <span className="font-bold text-slate-700">{history.length}</span> results
                                    </p>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white text-slate-600 transition-colors"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>
                                    
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                        <button
                                            key={page}
                                            onClick={() => handlePageChange(page)}
                                            className={`w-9 h-9 rounded-xl border text-sm font-bold transition-all ${
                                                currentPage === page
                                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    ))}

                                    <button
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                        className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white text-slate-600 transition-colors"
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            ) : null}
        </div>
    );
}

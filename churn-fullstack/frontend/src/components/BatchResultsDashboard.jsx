import React, { useState, useEffect } from 'react';
import { 
    CheckCircle, AlertTriangle, Users, DollarSign, Download, ArrowRight, 
    Activity, ShieldCheck, Search, Filter, ChevronLeft, ChevronRight, 
    TrendingUp, Sliders, Play, RotateCcw, AlertCircle, Layers, Lightbulb, Check
} from 'lucide-react';
import { 
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
    Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

export default function BatchResultsDashboard({ file, jobId, onReset, batchResults }) {
    const [animated, setAnimated] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [riskFilter, setRiskFilter] = useState('All');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [copySuccess, setCopySuccess] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setAnimated(true), 100);
        return () => clearTimeout(timer);
    }, []);

    // Clean data and fallback safeguards
    const records = batchResults || [];
    const totalCount = records.length;
    const highRiskCount = records.filter(r => r.risk === 'High').length;
    const lowRiskCount = records.filter(r => r.risk === 'Low').length;
    const highRiskPercent = totalCount > 0 ? Math.round((highRiskCount / totalCount) * 100) : 0;
    
    // Revenue calculations (assume $85 ARPU)
    const revenueRisk = records.filter(r => r.risk === 'High').reduce((sum, r) => sum + r.spend, 0);

    // Calculate dynamic actionable insights based on CSV stats
    const highRiskUsers = records.filter(r => r.risk === 'High');
    const highRiskOnM2M = highRiskUsers.filter(r => r.contract && r.contract.toLowerCase().includes('month')).length;
    const highRiskM2MPercent = highRiskUsers.length > 0 ? Math.round((highRiskOnM2M / highRiskUsers.length) * 100) : 0;

    const highRiskTicketsSum = highRiskUsers.reduce((sum, r) => sum + r.tickets, 0);
    const avgHighRiskTickets = highRiskUsers.length > 0 ? (highRiskTicketsSum / highRiskUsers.length).toFixed(1) : '0.0';

    const highRiskLowUsage = highRiskUsers.filter(r => r.usage < 50).length;
    const highRiskLowUsagePercent = highRiskUsers.length > 0 ? Math.round((highRiskLowUsage / highRiskUsers.length) * 100) : 0;

    // Chart Data 1: Risk Distribution
    const pieData = [
        { name: 'High Risk', value: highRiskCount },
        { name: 'Low Risk', value: lowRiskCount }
    ];

    // Chart Data 2: Average Risk by Tenure Bracket
    const bracket1 = records.filter(r => r.tenure <= 6);
    const bracket2 = records.filter(r => r.tenure > 6 && r.tenure <= 12);
    const bracket3 = records.filter(r => r.tenure > 12 && r.tenure <= 24);
    const bracket4 = records.filter(r => r.tenure > 24);

    const getAvgProb = (arr) => arr.length > 0 ? Math.round(arr.reduce((sum, r) => sum + r.probability, 0) / arr.length) : 0;

    const barData = [
        { name: '0-6 Months', 'Avg Risk %': getAvgProb(bracket1) },
        { name: '7-12 Months', 'Avg Risk %': getAvgProb(bracket2) },
        { name: '1-2 Years', 'Avg Risk %': getAvgProb(bracket3) },
        { name: '2+ Years', 'Avg Risk %': getAvgProb(bracket4) }
    ];

    // CSV Export Handler
    const handleExportCSV = () => {
        if (records.length === 0) return;
        const headers = ['Customer ID', 'Primary Metric', 'Prediction', 'Probability'];
        const rows = records.map(r => [
            r.customerId,
            `$${r.spend}/mo`,
            r.risk,
            `${r.probability}%`
        ]);
        const csvContent = [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', 'churn_report.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Copy Job ID
    const handleCopyJobId = () => {
        const id = jobId || 'SYS-9941';
        navigator.clipboard.writeText(id);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
    };

    // Client-side filtering
    const filteredRecords = records.filter(r => {
        const matchesSearch = r.customerId.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRisk = riskFilter === 'All' ? true : r.risk === riskFilter;
        return matchesSearch && matchesRisk;
    });

    // Pagination calculations
    const totalRecords = filteredRecords.length;
    const totalPages = Math.ceil(totalRecords / pageSize) || 1;
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalRecords);
    const paginatedRecords = filteredRecords.slice(startIndex, endIndex);

    // Keep page bounds in check when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, riskFilter, pageSize]);

    return (
        <div className={`w-full max-w-7xl mx-auto transition-all duration-700 transform ${animated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            
            {/* ── Header Section ── */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="relative">
                            <div className="absolute inset-0 bg-emerald-100 blur-sm rounded-full"></div>
                            <CheckCircle className="w-8 h-8 text-emerald-500 relative z-10" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
                            Batch Analytics Dashboard
                        </h2>
                    </div>
                    <p className="text-slate-500 flex flex-wrap items-center gap-x-2 text-sm">
                        <span>Successfully analyzed</span>
                        <span className="text-slate-700 font-semibold">{file?.name || 'dataset.csv'}</span>
                        <span className="text-slate-300">•</span>
                        <span>Job ID:</span>
                        <span 
                            onClick={handleCopyJobId} 
                            className="font-mono text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded cursor-pointer hover:bg-indigo-100 transition-all flex items-center gap-1 border border-indigo-100"
                            title="Click to copy Job ID"
                        >
                            {jobId || 'SYS-9941'}
                            {copySuccess ? <Check size={10} className="text-emerald-500" /> : null}
                        </span>
                    </p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={handleExportCSV}
                        className="btn-secondary"
                    >
                        <Download className="w-4 h-4 text-slate-500" /> Export CSV
                    </button>
                    <button 
                        onClick={onReset} 
                        className="btn-primary"
                    >
                        Process Another
                    </button>
                </div>
            </div>

            {/* ── KPI Grid ── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                {/* Total Size */}
                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                            <Users className="w-6 h-6 text-blue-600" />
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 rounded-lg text-slate-600 border border-slate-200 uppercase tracking-wider">
                            Total Segment
                        </span>
                    </div>
                    <h3 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-1">
                        {totalCount.toLocaleString()}
                    </h3>
                    <p className="text-sm text-slate-500 font-medium">Customer records parsed</p>
                </div>

                {/* Risk Distribution */}
                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-full blur-3xl -mr-10 -mt-10"></div>
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <div className="p-3 bg-red-50 rounded-xl border border-red-100">
                            <AlertTriangle className="w-6 h-6 text-red-500" />
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 bg-red-50 border border-red-100 rounded-lg text-red-600 uppercase tracking-wider">
                            {highRiskPercent}% Risk Rate
                        </span>
                    </div>
                    <h3 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-1 relative z-10">
                        {highRiskCount.toLocaleString()}
                    </h3>
                    <p className="text-sm text-slate-500 font-medium">High risk profile (&gt;50%)</p>
                </div>

                {/* Est. Revenue Impact */}
                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-full blur-3xl -mr-10 -mt-10"></div>
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                            <DollarSign className="w-6 h-6 text-amber-500" />
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 bg-amber-50 rounded-lg text-amber-600 border border-amber-100 uppercase tracking-wider">
                            MRR at Risk
                        </span>
                    </div>
                    <h3 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-1 relative z-10">
                        ${revenueRisk.toLocaleString()}
                    </h3>
                    <p className="text-sm text-slate-500 font-medium">Monthly revenue in risk zone</p>
                </div>
            </div>

            {/* ── Recharts Visualization Grid ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                
                {/* Donut Chart: Risk Distribution */}
                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2.5">
                            <Activity className="w-5 h-5 text-indigo-500" />
                            Risk Distribution Analysis
                        </h3>
                        <span className="text-xs font-medium px-2 py-1 bg-slate-50 rounded-lg text-slate-500 border border-slate-200">
                            Breakdown
                        </span>
                    </div>
                    
                    <div className="flex-1 flex flex-col md:flex-row items-center justify-around gap-6 py-4">
                        <div className="relative w-48 h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={65}
                                        outerRadius={85}
                                        paddingAngle={4}
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.name === 'High Risk' ? '#EF4444' : '#10B981'} />
                                        ))}
                                    </Pie>
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        itemStyle={{ color: '#334155', fontWeight: '500' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-3xl font-black text-slate-800">{highRiskPercent}%</span>
                                <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase mt-0.5">High Risk</span>
                            </div>
                        </div>

                        {/* Legends and Stats */}
                        <div className="space-y-4 w-full md:w-auto min-w-[200px]">
                            <div className="p-3.5 bg-red-50 border border-red-100 rounded-xl flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-3.5 h-3.5 rounded-full bg-red-500 shadow-sm"></div>
                                    <span className="text-sm font-semibold text-slate-700">High Risk</span>
                                </div>
                                <span className="text-sm font-bold text-red-600">{highRiskCount.toLocaleString()} ({highRiskPercent}%)</span>
                            </div>

                            <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 shadow-sm"></div>
                                    <span className="text-sm font-semibold text-slate-700">Low Risk</span>
                                </div>
                                <span className="text-sm font-bold text-emerald-600">{lowRiskCount.toLocaleString()} ({100 - highRiskPercent}%)</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bar Chart: Churn by Feature (Tenure) */}
                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2.5">
                            <TrendingUp className="w-5 h-5 text-indigo-500" />
                            Churn Probability by Tenure
                        </h3>
                        <span className="text-xs font-medium px-2 py-1 bg-slate-50 rounded-lg text-slate-500 border border-slate-200">
                            Feature Grouping
                        </span>
                    </div>

                    <div className="flex-1 w-full h-[210px] min-h-[210px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorIndigo" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.9}/>
                                        <stop offset="95%" stopColor="#818CF8" stopOpacity={0.7}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                                <XAxis dataKey="name" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} unit="%" />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    labelStyle={{ color: '#1E293B', fontWeight: 'bold' }}
                                    itemStyle={{ color: '#4F46E5', fontWeight: '600' }}
                                    cursor={{ fill: '#F8FAFC' }}
                                />
                                <Bar dataKey="Avg Risk %" fill="url(#colorIndigo)" radius={[6, 6, 0, 0]} barSize={42} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* ── Prescriptive AI Actionable Insights ── */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm mb-8">
                <div className="flex items-center gap-2.5 mb-6">
                    <div className="p-2 bg-indigo-50 rounded-xl border border-indigo-100">
                        <Lightbulb className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-800">Actionable Insights</h3>
                        <p className="text-sm text-slate-500">Prescriptive recommendations based on the analyzed cohort</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {/* Insight 1: Month-to-Month Contracts */}
                    <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl hover:shadow-md hover:border-indigo-200 transition-all duration-200 flex flex-col justify-between group">
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <span className="p-1.5 bg-rose-100 rounded-lg text-rose-500 group-hover:scale-110 transition-transform">🚨</span>
                                <span className="text-sm font-bold text-slate-800">Contract Type Vulnerability</span>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed">
                                <strong className="text-rose-600">{highRiskM2MPercent}%</strong> of High-Risk users are on Month-to-Month contracts, indicating a severe lack of long-term commitment.
                            </p>
                        </div>
                        <div className="mt-5 pt-4 border-t border-slate-200">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Prescription Action</span>
                            <span className="text-sm font-semibold text-indigo-600">Launch an annual upgrade discount campaign with 20% savings.</span>
                        </div>
                    </div>

                    {/* Insight 2: Support Tickets outreach */}
                    <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl hover:shadow-md hover:border-indigo-200 transition-all duration-200 flex flex-col justify-between group">
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <span className="p-1.5 bg-amber-100 rounded-lg text-amber-500 group-hover:scale-110 transition-transform">🎫</span>
                                <span className="text-sm font-bold text-slate-800">Support Ticket Load</span>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed">
                                High-Risk customers average <strong className="text-amber-600">{avgHighRiskTickets}</strong> support tickets in the current period, reflecting active configuration friction.
                            </p>
                        </div>
                        <div className="mt-5 pt-4 border-t border-slate-200">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Prescription Action</span>
                            <span className="text-sm font-semibold text-indigo-600">Trigger proactive outreach from Customer Success to resolve outstanding queues.</span>
                        </div>
                    </div>

                    {/* Insight 3: Feature Usage Adoption */}
                    <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl hover:shadow-md hover:border-indigo-200 transition-all duration-200 flex flex-col justify-between group">
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <span className="p-1.5 bg-blue-100 rounded-lg text-blue-500 group-hover:scale-110 transition-transform">📉</span>
                                <span className="text-sm font-bold text-slate-800">Low Feature Engagement</span>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed">
                                <strong className="text-blue-600">{highRiskLowUsagePercent}%</strong> of High-Risk users show critically low feature usage (&lt; 50 counts), representing immediate drop-off warning.
                            </p>
                        </div>
                        <div className="mt-5 pt-4 border-t border-slate-200">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Prescription Action</span>
                            <span className="text-sm font-semibold text-indigo-600">Deliver a targeted educational onboarding series focusing on core value features.</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Detailed Customer Grid ── */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden mb-12">
                
                {/* Grid Header Controls */}
                <div className="p-6 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50">
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2.5">
                            <ShieldCheck className="w-5.5 h-5.5 text-indigo-500" />
                            Customer Segment Analysis
                        </h3>
                        <p className="text-sm text-slate-500 mt-1">Detailed list of individual predictions and automated mitigations</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {/* Search Input */}
                        <div className="relative">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input 
                                type="text"
                                placeholder="Search Customer ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-400 w-full sm:w-[220px] transition-all shadow-sm"
                            />
                        </div>

                        {/* Filter Risk */}
                        <div className="relative flex items-center">
                            <select 
                                value={riskFilter}
                                onChange={(e) => setRiskFilter(e.target.value)}
                                className="form-select pl-3 bg-white"
                            >
                                <option value="All">All Risks</option>
                                <option value="High">High Risk Only</option>
                                <option value="Low">Low Risk Only</option>
                            </select>
                        </div>

                        {/* Page Size */}
                        <div className="relative flex items-center">
                            <select 
                                value={pageSize}
                                onChange={(e) => setPageSize(Number(e.target.value))}
                                className="form-select pl-3 bg-white"
                            >
                                <option value="10">10 Rows</option>
                                <option value="25">25 Rows</option>
                                <option value="50">50 Rows</option>
                            </select>
                        </div>
                        
                        <button 
                            onClick={handleExportCSV}
                            className="btn-secondary"
                        >
                            <Download className="w-4 h-4" /> Export Report
                        </button>
                    </div>
                </div>

                {/* Grid Table Container */}
                <div className="overflow-x-auto w-full">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                <th className="py-4 px-6">Customer ID</th>
                                <th className="py-4 px-4">Primary Metric (Spend)</th>
                                <th className="py-4 px-4 text-center">Churn Risk</th>
                                <th className="py-4 px-4 min-w-[150px]">Probability (%)</th>
                                <th className="py-4 px-6">Recommended Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedRecords.length > 0 ? (
                                paginatedRecords.map((risk, idx) => (
                                    <tr 
                                        key={idx} 
                                        className="hover:bg-slate-50 transition-colors duration-150 text-slate-600 text-sm"
                                    >
                                        {/* Customer ID */}
                                        <td className="py-4 px-6 font-semibold text-slate-800">
                                            {risk.customerId}
                                        </td>
                                        
                                        {/* Spend */}
                                        <td className="py-4 px-4 font-mono font-medium">
                                            ${risk.spend}/mo
                                        </td>
                                        
                                        {/* Risk Badge */}
                                        <td className="py-4 px-4 text-center">
                                            {risk.risk === 'High' ? (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-red-100">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                                                    High
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 border border-emerald-100">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                                    Low
                                                </span>
                                            )}
                                        </td>
                                        
                                        {/* Probability Bar */}
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-3">
                                                <span className="text-xs font-bold font-mono w-8 text-right text-slate-600">
                                                    {risk.probability}%
                                                </span>
                                                <div className="w-24 bg-slate-100 rounded-full h-2 overflow-hidden shadow-inner">
                                                    <div 
                                                        className={`h-2 rounded-full transition-all duration-300 ${
                                                            risk.probability > 50 
                                                                ? 'bg-gradient-to-r from-red-500 to-red-400' 
                                                                : 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                                                        }`}
                                                        style={{ width: `${risk.probability}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </td>
                                        
                                        {/* Recommended Action */}
                                        <td className="py-4 px-6 font-medium text-indigo-600">
                                            {risk.recommendedAction}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="py-12 text-center text-slate-500 text-sm font-medium">
                                        No matching customer records found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Table Footer / Pager */}
                {totalRecords > 0 && (
                    <div className="p-4 border-t border-slate-200 bg-white flex flex-col sm:flex-row items-center justify-between gap-4">
                        <span className="text-xs font-semibold text-slate-500">
                            Showing <strong className="text-slate-800">{startIndex + 1}</strong> to{' '}
                            <strong className="text-slate-800">{endIndex}</strong> of{' '}
                            <strong className="text-slate-800">{totalRecords}</strong> records
                        </span>

                        {/* Page navigation */}
                        <div className="flex items-center gap-2">
                            <button 
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-slate-800 hover:bg-slate-50 disabled:opacity-50 disabled:pointer-events-none transition-all"
                                title="Previous Page"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            
                            <div className="flex items-center gap-1.5">
                                {Array.from({ length: totalPages }, (_, i) => i + 1)
                                    .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                                    .map((p, index, array) => {
                                        // Simple ellipsis handling
                                        const showEllipsis = index > 0 && p - array[index - 1] > 1;
                                        return (
                                            <React.Fragment key={p}>
                                                {showEllipsis && <span className="text-slate-400 text-xs px-1">...</span>}
                                                <button
                                                    onClick={() => setCurrentPage(p)}
                                                    className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all ${
                                                        currentPage === p 
                                                            ? 'bg-indigo-600 border-indigo-600 text-white' 
                                                            : 'bg-white border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    {p}
                                                </button>
                                            </React.Fragment>
                                        );
                                    })}
                            </div>

                            <button 
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-slate-800 hover:bg-slate-50 disabled:opacity-50 disabled:pointer-events-none transition-all"
                                title="Next Page"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

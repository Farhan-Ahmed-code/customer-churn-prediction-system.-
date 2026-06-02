import React, { useState, useEffect, useContext } from 'react';
import { 
    MessageSquare, ThumbsUp, ActivitySquare, AlertCircle, TrendingUp, 
    TrendingDown, Download, AlertTriangle, Search, Users, CheckCircle2, 
    Clock, ArrowUpRight, Calendar, Sliders, MessageCircle, HelpCircle
} from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { apiClient } from '../services/api';
import { 
    ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    BarChart, Bar, Cell
} from 'recharts';

export default function FeedbackAnalytics() {
    const { user } = useContext(AuthContext);
    const [dateRange, setDateRange] = useState('30'); // '7' | '30' | '90'
    const [searchTerm, setSearchTerm] = useState('');
    const [stats, setStats] = useState({
        totalAnalyzed: 0,
        avgSentiment: 0,
        topDriver: 'Pricing',
        categories: [],
        trendData: [],
        quotes: []
    });

    // Mock data repository matching date ranges
    const dataRepo = {
        '7': {
            totalAnalyzed: 38,
            avgSentiment: -0.15,
            topDriver: 'Bugs/UX',
            topDriverImpact: 50,
            trendPercent: '+8% vs last week',
            categories: [
                { name: 'Pricing', percent: 20, count: 8 },
                { name: 'Bugs/UX', percent: 50, count: 19 },
                { name: 'Missing Features', percent: 20, count: 8 },
                { name: 'Customer Support', percent: 10, count: 3 }
            ],
            trendData: [
                { date: 'May 26', Sentiment: -0.2 },
                { date: 'May 27', Sentiment: -0.3 },
                { date: 'May 28', Sentiment: -0.1 },
                { date: 'May 29', Sentiment: -0.4 },
                { date: 'May 30', Sentiment: -0.1 },
                { date: 'May 31', Sentiment: 0.0 },
                { date: 'Jun 01', Sentiment: -0.15 }
            ],
            quotes: [
                { id: 6, text: "The database export has crashed three times today. Please fix this critical bug.", sentiment: -0.9, category: 'Bugs/UX', user: 'Sophia Wang', avatarColor: 'bg-purple-500/20 text-purple-400 border border-purple-500/30', time: '1 hour ago' },
                { id: 7, text: "Missing dark mode in the main analytics builder. My eyes hurt at night.", sentiment: -0.2, category: 'Missing Features', user: 'Marcus Aurelius', avatarColor: 'bg-amber-500/20 text-amber-400 border border-amber-500/30', time: '4 hours ago' },
                { id: 8, text: "Pricing is slightly high, but the prediction models are highly helpful.", sentiment: 0.2, category: 'Pricing', user: 'Clara Oswald', avatarColor: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30', time: '12 hours ago' },
                { id: 11, text: "Customer support resolved our setup issues within minutes. Excellent slow response resolution.", sentiment: 0.6, category: 'Customer Support', user: 'Lana Rhoades', avatarColor: 'bg-blue-500/20 text-blue-400 border border-blue-500/30', time: '1 day ago' }
            ]
        },
        '30': {
            totalAnalyzed: 142,
            avgSentiment: -0.42,
            topDriver: 'Pricing',
            topDriverImpact: 45,
            trendPercent: '+12% vs last month',
            categories: [
                { name: 'Pricing', percent: 45, count: 64 },
                { name: 'Bugs/UX', percent: 30, count: 42 },
                { name: 'Missing Features', percent: 15, count: 21 },
                { name: 'Customer Support', percent: 10, count: 15 }
            ],
            trendData: [
                { date: 'May 05', Sentiment: -0.2 },
                { date: 'May 10', Sentiment: -0.5 },
                { date: 'May 15', Sentiment: -0.3 },
                { date: 'May 20', Sentiment: -0.6 },
                { date: 'May 25', Sentiment: -0.4 },
                { date: 'Jun 01', Sentiment: -0.42 }
            ],
            quotes: [
                { id: 1, text: "It's too expensive for my team. We might migrate to a cheaper plan unless pricing scales down.", sentiment: -0.8, category: 'Pricing', user: 'John Doe', avatarColor: 'bg-red-500/20 text-red-400 border border-red-500/30', time: '2 hours ago' },
                { id: 2, text: "The app crashes on export. Extremely frustrating UX during peak hours.", sentiment: -0.9, category: 'Bugs/UX', user: 'Alice Smith', avatarColor: 'bg-purple-500/20 text-purple-400 border border-purple-500/30', time: '5 hours ago' },
                { id: 3, text: "Missing dark mode in the main prediction builder.", sentiment: -0.2, category: 'Missing Features', user: 'Bob Johnson', avatarColor: 'bg-amber-500/20 text-amber-400 border border-amber-500/30', time: '1 day ago' },
                { id: 4, text: "Customer support was super slow to respond to our API key provisioning request.", sentiment: -0.6, category: 'Customer Support', user: 'Eva Green', avatarColor: 'bg-blue-500/20 text-blue-400 border border-blue-500/30', time: '2 days ago' },
                { id: 5, text: "We love the prediction accuracy, but the billing model is confusing and pricing is high.", sentiment: -0.4, category: 'Pricing', user: 'David Kim', avatarColor: 'bg-teal-500/20 text-teal-400 border border-teal-500/30', time: '3 days ago' }
            ]
        },
        '90': {
            totalAnalyzed: 485,
            avgSentiment: -0.55,
            topDriver: 'Pricing',
            topDriverImpact: 48,
            trendPercent: '+22% vs last quarter',
            categories: [
                { name: 'Pricing', percent: 48, count: 233 },
                { name: 'Bugs/UX', percent: 25, count: 121 },
                { name: 'Missing Features', percent: 17, count: 82 },
                { name: 'Customer Support', percent: 10, count: 49 }
            ],
            trendData: [
                { date: 'Mar 15', Sentiment: -0.3 },
                { date: 'Apr 01', Sentiment: -0.6 },
                { date: 'Apr 15', Sentiment: -0.4 },
                { date: 'May 01', Sentiment: -0.5 },
                { date: 'May 15', Sentiment: -0.3 },
                { date: 'Jun 01', Sentiment: -0.55 }
            ],
            quotes: [
                { id: 1, text: "It's too expensive for my team. We might migrate to a cheaper plan unless pricing scales down.", sentiment: -0.8, category: 'Pricing', user: 'John Doe', avatarColor: 'bg-red-500/20 text-red-400 border border-red-500/30', time: '2 hours ago' },
                { id: 2, text: "The app crashes on export. Extremely frustrating UX during peak hours.", sentiment: -0.9, category: 'Bugs/UX', user: 'Alice Smith', avatarColor: 'bg-purple-500/20 text-purple-400 border border-purple-500/30', time: '5 hours ago' },
                { id: 9, text: "The software has been very slow since the latest release. Interface lag is noticeable.", sentiment: -0.7, category: 'Bugs/UX', user: 'Dan Higgins', avatarColor: 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30', time: '1 week ago' },
                { id: 10, text: "Outstanding prediction models! We secured three customer renewals already, despite high pricing.", sentiment: 0.8, category: 'Customer Support', user: 'Sarah Jenkins', avatarColor: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30', time: '2 weeks ago' }
            ]
        }
    };

    useEffect(() => {
        const selectedData = dataRepo[dateRange];
        setStats(selectedData);
    }, [dateRange]);

    // Sentiment text helper
    const getSentimentLabel = (score) => {
        if (score < -0.6) return { text: 'Highly Negative', color: 'text-red-400 bg-red-500/10 border-red-500/25' };
        if (score < -0.2) return { text: 'Slightly Negative', color: 'text-amber-400 bg-amber-500/10 border-amber-500/25' };
        if (score <= 0.2) return { text: 'Neutral', color: 'text-slate-600 bg-slate-100 border-slate-200' };
        return { text: 'Positive', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25' };
    };

    // Keyword highlighter inside Quote Texts
    const highlightKeywords = (text) => {
        const keywords = ["expensive", "crashes", "crash", "crashed", "slow", "dark mode", "missing", "pricing", "support", "billing", "premium"];
        let formatted = text;
        keywords.forEach(kw => {
            const regex = new RegExp(`\\b(${kw})\\b`, 'gi');
            formatted = formatted.replace(regex, '<strong>$1</strong>');
        });
        return <span className="leading-relaxed text-slate-700" dangerouslySetInnerHTML={{ __html: formatted }} />;
    };

    // User initials helper
    const getInitials = (name) => {
        if (!name) return 'U';
        const parts = name.split(' ');
        if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
        return name[0].toUpperCase();
    };

    // Export Feedback Quotes as CSV
    const handleExportCSV = () => {
        if (stats.quotes.length === 0) return;
        const headers = ['Quote ID', 'Author', 'Quote Text', 'Category', 'Sentiment Score', 'Timestamp'];
        const rows = stats.quotes.map(q => [
            q.id,
            q.user,
            q.text,
            q.category,
            q.sentiment,
            q.time
        ]);
        const csvContent = [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', 'feedback_report.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Filter quotes based on search query
    const filteredQuotes = stats.quotes.filter(q => 
        q.text.toLowerCase().includes(searchTerm.toLowerCase()) || 
        q.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const sentimentMeta = getSentimentLabel(stats.avgSentiment);
    
    // SVG Sentiment Ring variables
    const ringPercent = Math.round(((stats.avgSentiment + 1) / 2) * 100); // maps -1..1 to 0..100
    const ringRadius = 16;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const strokeDashoffset = ringCircumference * (1 - ringPercent / 100);

    return (
        <div className="flex flex-col min-h-screen bg-transparent text-slate-800 p-8">
            
            {/* ── Page Header & Controls ── */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm backdrop-blur-md">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
                        <MessageSquare className="w-8 h-8 text-indigo-400" />
                        Feedback Analytics
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">
                        NLP sentiment metrics and conversational intelligence metrics extracted from customer surveys.
                    </p>
                </div>
                
                <div className="flex items-center gap-3 flex-wrap">
                    {/* Date Range Dropdown */}
                    <div className="relative flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <select 
                            value={dateRange}
                            onChange={(e) => setDateRange(e.target.value)}
                            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500 hover:border-slate-300 shadow-sm cursor-pointer pr-8 appearance-none"
                            style={{
                                backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'right 8px center',
                                backgroundSize: '16px'
                            }}
                        >
                            <option value="7">Last 7 Days</option>
                            <option value="30">Last 30 Days</option>
                            <option value="90">Last 90 Days</option>
                        </select>
                    </div>

                    {/* Export Button */}
                    <button 
                        onClick={handleExportCSV}
                        className="px-4 py-2 border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-xl transition-all duration-200 flex items-center gap-2 active:scale-95 shadow-sm"
                    >
                        <Download className="w-4 h-4 text-slate-400" /> Export Report
                    </button>
                </div>
            </div>

            {/* ── 3-Column Enhanced KPI Metrics Grid ── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                
                {/* Metric 1: Total Feedback */}
                <div className="bg-white border border-slate-100 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-200 transition-all duration-300 shadow-sm">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -mr-10 -mt-10 transition-transform duration-500 group-hover:scale-150"></div>
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                            <MessageCircle className="w-6 h-6 text-indigo-400" />
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
                            <TrendingUp className="w-3.5 h-3.5" />
                            {stats.trendPercent}
                        </span>
                    </div>
                    <h3 className="text-4xl font-extrabold text-slate-800 tracking-tight mb-1 relative z-10">
                        {stats.totalAnalyzed.toLocaleString()}
                    </h3>
                    <p className="text-sm text-slate-500 font-semibold">Total comments analyzed</p>
                </div>

                {/* Metric 2: Sentiment Score Ring */}
                <div className="bg-white border border-slate-100 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-200 transition-all duration-300 shadow-sm">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl -mr-10 -mt-10 transition-transform duration-500 group-hover:scale-150"></div>
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
                            <ActivitySquare className="w-6 h-6 text-amber-400" />
                        </div>
                        <span className={`text-xs font-bold px-2.5 py-1 border rounded-lg ${sentimentMeta.color}`}>
                            {sentimentMeta.text}
                        </span>
                    </div>
                    <div className="flex items-center gap-4 relative z-10">
                        <h3 className="text-4xl font-extrabold text-slate-800 tracking-tight mb-1">
                            {stats.avgSentiment}
                        </h3>
                        {/* Circular Sentiment Progress Ring */}
                        <div className="relative w-10 h-10">
                            <svg className="w-10 h-10 transform -rotate-90">
                                <circle cx="20" cy="20" r={ringRadius} stroke="#F1F5F9" strokeWidth="3" fill="transparent" />
                                <circle cx="20" cy="20" r={ringRadius} stroke={stats.avgSentiment < -0.5 ? '#EF4444' : '#F59E0B'} strokeWidth="3" fill="transparent"
                                    strokeDasharray={ringCircumference}
                                    strokeDashoffset={strokeDashoffset}
                                    strokeLinecap="round"
                                />
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-extrabold text-slate-400">
                                {ringPercent}%
                            </span>
                        </div>
                    </div>
                    <p className="text-sm text-slate-500 font-semibold mt-1">Average cohort emotional polarity</p>
                </div>

                {/* Metric 3: Top Churn Driver */}
                <div className="bg-white border border-slate-100 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-200 transition-all duration-300 shadow-sm">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl -mr-10 -mt-10 transition-transform duration-500 group-hover:scale-150"></div>
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20">
                            <AlertTriangle className="w-6 h-6 text-red-400 animate-pulse" />
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 uppercase tracking-wider">
                            {stats.topDriverImpact}% Impact
                        </span>
                    </div>
                    <h3 className="text-4xl font-extrabold text-slate-800 tracking-tight mb-1 relative z-10">
                        {stats.topDriver}
                    </h3>
                    <p className="text-sm text-slate-500 font-semibold">Primary attrition factor</p>
                </div>
            </div>

            {/* ── Recharts Visualizations Grid ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                
                {/* Trend: Sentiment Over Time */}
                <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm flex flex-col hover:border-slate-200 transition-all duration-300">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2.5">
                            <ActivitySquare className="w-5 h-5 text-indigo-400" />
                            Sentiment Score Trend
                        </h3>
                        <span className="text-xs font-semibold px-2 py-1 bg-slate-50 rounded-lg text-slate-500 border border-slate-200">
                            POLARITY
                        </span>
                    </div>

                    <div className="flex-1 w-full h-[240px] min-h-[240px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorSentiment" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#818CF8" stopOpacity={0.4}/>
                                        <stop offset="95%" stopColor="#818CF8" stopOpacity={0.0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} domain={[-1.0, 1.0]} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px' }}
                                    labelStyle={{ color: '#1e293b', fontWeight: 'bold' }}
                                    itemStyle={{ color: '#818CF8' }}
                                />
                                <Area type="monotone" dataKey="Sentiment" stroke="#818CF8" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSentiment)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Distribution: Category Distribution Horizontal Bar */}
                <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm flex flex-col hover:border-slate-200 transition-all duration-300">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2.5">
                            <Sliders className="w-5 h-5 text-indigo-400" />
                            Category Volume Distribution
                        </h3>
                        <span className="text-xs font-semibold px-2 py-1 bg-slate-50 rounded-lg text-slate-500 border border-slate-200">
                            VOLUME
                        </span>
                    </div>

                    <div className="flex-1 w-full h-[240px] min-h-[240px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.categories} layout="vertical" margin={{ top: 10, right: 20, left: 15, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorBar" x1="0" y1="0" x2="1" y2="0">
                                        <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.9}/>
                                        <stop offset="95%" stopColor="#6366F1" stopOpacity={0.7}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                                <XAxis type="number" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} unit="%" />
                                <YAxis type="category" dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px' }}
                                    itemStyle={{ color: '#818CF8' }}
                                    cursor={{ fill: '#F1F5F9', opacity: 0.8 }}
                                />
                                <Bar dataKey="percent" fill="url(#colorBar)" radius={[0, 4, 4, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* ── Voice of the Customer Feed ── */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 hover:border-slate-200 transition-all duration-300">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-slate-100 pb-5">
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                            <ThumbsUp className="w-5.5 h-5.5 text-indigo-400" />
                            Voice of the Customer Feed
                        </h3>
                        <p className="text-sm text-slate-500 mt-1">Real-time transcripts mapped by linguistic sentiment polarity</p>
                    </div>

                    {/* Search filter input */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input 
                            type="text"
                            placeholder="Search feedback..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2 bg-white border border-slate-300 shadow-sm rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent hover:border-slate-400 placeholder-slate-400 w-full sm:w-[240px] transition-all"
                        />
                    </div>
                </div>

                {/* Card masonry layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    {filteredQuotes.length > 0 ? (
                        filteredQuotes.map(q => (
                            <div key={q.id} className="bg-slate-50 border border-slate-100 p-5 rounded-xl hover:border-slate-200 hover:bg-white shadow-sm transition-all duration-200 flex flex-col justify-between group">
                                <div className="space-y-3.5">
                                    {/* Quote Text */}
                                    <p className="text-sm italic font-medium relative pl-5 text-slate-700 leading-relaxed">
                                        <span className="absolute left-0 top-0 text-indigo-500 text-2xl leading-none font-serif">“</span>
                                        {highlightKeywords(q.text)}
                                        <span className="text-indigo-500 text-xl leading-none font-serif">”</span>
                                    </p>
                                </div>

                                {/* Meta details bar */}
                                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-3">
                                    <div className="flex items-center gap-3">
                                        {/* Avatar placeholder */}
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${q.avatarColor}`}>
                                            {getInitials(q.user)}
                                        </div>
                                        <div>
                                            <span className="text-xs font-bold text-slate-800 block">{q.user}</span>
                                            <span className="text-[10px] text-slate-500 font-semibold flex items-center gap-1 mt-0.5">
                                                <Clock className="w-3 h-3" />
                                                {q.time}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Badges */}
                                    <div className="flex items-center gap-2">
                                        {/* Sentiment badge */}
                                        <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded ${
                                            q.sentiment < 0 
                                                ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                                                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                        }`}>
                                            Score: {q.sentiment}
                                        </span>
                                        
                                        {/* Category tag */}
                                        <span className="text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded">
                                            {q.category}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full py-12 text-center text-slate-500 text-sm font-semibold">
                            No recent feedback transcripts matching your search query.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

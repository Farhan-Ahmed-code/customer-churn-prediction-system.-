import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, ActivitySquare, TrendingUp, Users } from 'lucide-react';

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-500/30">
            <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xl font-bold tracking-tight">
                        <div className="w-8 h-8 rounded-lg bg-yellow-400 flex items-center justify-center shadow-[0_0_15px_rgba(250,204,21,0.3)]">
                            <Zap size={18} className="text-slate-900" fill="currentColor" />
                        </div>
                        ChurnSense
                    </div>
                    <div className="flex gap-4 items-center">
                        <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Sign In</Link>
                        <Link to="/register" className="text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-lg transition-all shadow-[0_0_20px_rgba(37,99,235,0.2)] hover:shadow-[0_0_25px_rgba(37,99,235,0.4)]">Get Started</Link>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-6 pt-24 pb-32">
                <div className="text-center max-w-4xl mx-auto mb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-sm font-medium mb-8">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                        </span>
                        Introducing Multi-Domain AI Models
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-600 bg-clip-text text-transparent">
                        Stop guessing why <br/> customers leave.
                    </h1>
                    <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
                        Enterprise-grade AI churn prediction, SHAP explainability, and automated win-back workflows designed for Telco, SaaS, and E-commerce.
                    </p>
                    <div className="flex items-center justify-center gap-4">
                        <Link to="/register" className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 py-4 rounded-xl transition-all shadow-[0_0_30px_rgba(37,99,235,0.25)] hover:shadow-[0_0_40px_rgba(37,99,235,0.4)] text-lg">
                            Start Free Trial
                        </Link>
                        <Link to="/login" className="bg-white hover:bg-slate-50 text-slate-800 font-semibold px-8 py-4 rounded-xl border border-slate-300 shadow-sm transition-all text-lg">
                            View Demo
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                    <div className="bg-white border border-slate-200 shadow-sm p-8 rounded-2xl hover:border-slate-300 transition-colors">
                        <ActivitySquare className="w-10 h-10 text-blue-400 mb-6" />
                        <h3 className="text-xl font-bold text-slate-900 mb-3">Predictive AI</h3>
                        <p className="text-slate-600 leading-relaxed">XGBoost models trained specifically for your industry domain to flag at-risk accounts before they cancel.</p>
                    </div>
                    <div className="bg-white border border-slate-200 shadow-sm p-8 rounded-2xl hover:border-slate-300 transition-colors">
                        <Users className="w-10 h-10 text-emerald-400 mb-6" />
                        <h3 className="text-xl font-bold text-slate-900 mb-3">SHAP Insights</h3>
                        <p className="text-slate-600 leading-relaxed">Understand exactly *why* a user is churning with feature-level explainability injected right into your dashboard.</p>
                    </div>
                    <div className="bg-white border border-slate-200 shadow-sm p-8 rounded-2xl hover:border-slate-300 transition-colors">
                        <TrendingUp className="w-10 h-10 text-yellow-400 mb-6" />
                        <h3 className="text-xl font-bold text-slate-900 mb-3">Recover MRR</h3>
                        <p className="text-slate-600 leading-relaxed">Trigger intelligent Slack alerts and automated email sequences to save accounts before the billing cycle ends.</p>
                    </div>
                </div>
            </main>
        </div>
    );
}

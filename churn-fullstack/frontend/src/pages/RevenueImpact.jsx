import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const data = [
  { month: 'Jan', projectedMRR: 50000, savedMRR: 50000 },
  { month: 'Feb', projectedMRR: 48000, savedMRR: 51000 },
  { month: 'Mar', projectedMRR: 45000, savedMRR: 53500 },
  { month: 'Apr', projectedMRR: 41000, savedMRR: 55000 },
  { month: 'May', projectedMRR: 36000, savedMRR: 58000 },
  { month: 'Jun', projectedMRR: 30000, savedMRR: 62000 },
];

export default function RevenueImpact() {
    return (
        <div className="flex flex-col min-h-screen bg-transparent text-slate-800 p-8">
            <h1 className="text-3xl font-extrabold tracking-tight mb-6">Revenue Impact ROI</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500 mb-2">Total Revenue Saved</p>
                    <h2 className="text-3xl font-bold text-emerald-600">$124,500</h2>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500 mb-2">Current At-Risk MRR</p>
                    <h2 className="text-3xl font-bold text-red-600">$45,200</h2>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500 mb-2">Avg. Recovery Rate</p>
                    <h2 className="text-3xl font-bold text-blue-600">68%</h2>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-[400px]">
                <h3 className="text-lg font-bold text-slate-800 mb-4">MRR Trend Analysis (6 Months)</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 25 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="month" stroke="#64748b" />
                        <YAxis stroke="#64748b" />
                        <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px' }} labelStyle={{ color: '#1e293b', fontWeight: 'bold' }} />
                        <Legend />
                        <Line type="monotone" dataKey="projectedMRR" name="Projected MRR (No AI)" stroke="#ef4444" strokeWidth={3} />
                        <Line type="monotone" dataKey="savedMRR" name="Saved MRR (With AI)" stroke="#eab308" strokeWidth={3} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

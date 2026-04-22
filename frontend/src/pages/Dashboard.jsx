import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import axios from 'axios'
import Header from '../components/Header'
import StepIndicator from '../components/StepIndicator'
import PersonalInfo from '../components/steps/PersonalInfo'
import ServicesInfo from '../components/steps/ServicesInfo'
import AccountInfo from '../components/steps/AccountInfo'
import ResultCard from '../components/ResultCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { ActivitySquare, Activity, TrendingUp, ShieldCheck } from 'lucide-react'

const STEPS = ['Personal Info', 'Services', 'Account & Billing']
const API_URL = 'http://localhost:5000/api/predict'

const defaultValues = {
    gender: 'Male',
    SeniorCitizen: 0,
    Partner: 'No',
    Dependents: 'No',
    tenure: '',
    PhoneService: 'Yes',
    MultipleLines: 'No',
    InternetService: 'Fiber optic',
    OnlineSecurity: 'No',
    OnlineBackup: 'No',
    DeviceProtection: 'No',
    TechSupport: 'No',
    StreamingTV: 'No',
    StreamingMovies: 'No',
    Contract: 'Month-to-month',
    PaperlessBilling: 'Yes',
    PaymentMethod: 'Electronic check',
    MonthlyCharges: '',
    TotalCharges: '',
}

function AnalyticsStats() {
    const [stats, setStats] = useState({ total: 0, highRisk: 0, safeRate: 0 })
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/history')
                const history = response.data.history || []
                const total = history.length
                const highRisk = history.filter(h => h.prediction === 'Churn').length
                const safeRate = total > 0 ? Math.round(((total - highRisk) / total) * 100) : 0

                setStats({ total, highRisk, safeRate })
            } catch (err) {
                setError('Failed to load stats')
            } finally {
                setLoading(false)
            }
        }
        fetchStats()
    }, [])

    if (error) {
        return (
            <div className="mb-8 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                ⚠️ {error}. Please check the backend connection.
            </div>
        )
    }

    if (loading) {
        return (
            <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-28 bg-slate-800/30 border border-slate-700 rounded-2xl"></div>
                ))}
            </div>
        )
    }

    return (
        <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-800/30 border border-slate-700 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-400 text-sm font-medium">Total Scans</span>
                    <Activity className="w-6 h-6 text-blue-500" />
                </div>
                <div className="text-3xl font-bold text-slate-100">{stats.total}</div>
            </div>
            
            <div className="bg-slate-800/30 border border-slate-700 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-400 text-sm font-medium">High Risk</span>
                    <TrendingUp className="w-6 h-6 text-red-500" />
                </div>
                <div className="text-3xl font-bold text-slate-100">{stats.highRisk}</div>
            </div>
            
            <div className="bg-slate-800/30 border border-slate-700 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-400 text-sm font-medium">Safe Rate</span>
                    <ShieldCheck className="w-6 h-6 text-emerald-500" />
                </div>
                <div className="text-3xl font-bold text-slate-100">{stats.safeRate}%</div>
            </div>
        </div>
    )
}

export default function Dashboard() {
    const [currentStep, setCurrentStep] = useState(0)
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState(null)
    const [apiError, setApiError] = useState(null)

    const form = useForm({ defaultValues, mode: 'onChange' })

    const nextStep = async () => {
        const fieldsPerStep = [
            ['gender', 'SeniorCitizen', 'Partner', 'Dependents', 'tenure'],
            ['PhoneService', 'MultipleLines', 'InternetService', 'OnlineSecurity',
                'OnlineBackup', 'DeviceProtection', 'TechSupport', 'StreamingTV', 'StreamingMovies'],
            ['Contract', 'PaperlessBilling', 'PaymentMethod', 'MonthlyCharges', 'TotalCharges'],
        ]
        const valid = await form.trigger(fieldsPerStep[currentStep])
        if (valid) setCurrentStep(s => s + 1)
    }

    const prevStep = () => setCurrentStep(s => s - 1)


    const onSubmit = async (data) => {
        setLoading(true)
        setApiError(null)
        setResult(null)

        // Ensure numerical features are properly converted safely.
        // Treating empty strings or invalid numbers as 0 or simply passing them as numbers
        const payload = {
            ...data,
            SeniorCitizen: Number(data.SeniorCitizen) || 0,
            tenure: Number(data.tenure) || 0,
            MonthlyCharges: data.MonthlyCharges === '' ? 0 : parseFloat(data.MonthlyCharges),
            TotalCharges: data.TotalCharges === '' ? 0 : parseFloat(data.TotalCharges),
        }

        try {
            const { data: res } = await axios.post(API_URL, payload)
            setResult({ ...res, input: payload })
        } catch (err) {
            console.error('API Error:', err.response || err)
            setApiError(
                err?.response?.data?.error ||
                err?.response?.data?.detail ||
                err?.message ||
                'Could not reach the prediction API. Make sure FastAPI and Node server are running.'
            )
        } finally {
            setLoading(false)
        }
    }

    const reset = () => {
        form.reset(defaultValues)
        setResult(null)
        setApiError(null)
        setCurrentStep(0)
    }

    return (
        <div className="min-h-screen bg-[#111827] text-slate-200">
            <Header />

            <main className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
                {/* ── Analytics Stats Row ── */}
                <AnalyticsStats />

                {/* ── Results view ── */}
                {result ? (
                    <ResultCard result={result} onReset={reset} />
                ) : (
                    <>
                        <StepIndicator steps={STEPS} current={currentStep} />

                        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                            <div className="bg-slate-800/20 border border-slate-700/50 rounded-2xl p-6 mt-6 animate-slide-up shadow-lg">
                                {currentStep === 0 && <PersonalInfo form={form} />}
                                {currentStep === 1 && <ServicesInfo form={form} />}
                                {currentStep === 2 && <AccountInfo form={form} />}

                                {/* ── API Error ── */}
                                {apiError && (
                                    <div className="mt-5 p-4 rounded-xl bg-red-900/20 border border-red-500/30 text-red-400 text-sm flex items-start gap-2">
                                        <ActivitySquare size={16} className="mt-0.5 shrink-0" />
                                        <span>{apiError}</span>
                                    </div>
                                )}

                                {/* ── Navigation ── */}
                                <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-700/50">
                                    <button
                                        type="button"
                                        onClick={prevStep}
                                        disabled={currentStep === 0}
                                        className="px-6 py-2.5 rounded-lg border border-slate-700 text-slate-300 font-medium hover:bg-slate-800 disabled:opacity-30 transition-colors"
                                    >
                                        ← Back
                                    </button>

                                    {currentStep < STEPS.length - 1 ? (
                                        <button type="button" onClick={nextStep} className="px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors">
                                            Continue →
                                        </button>
                                    ) : (
                                        <button type="submit" disabled={loading} className="px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors flex items-center gap-2">
                                            {loading ? <LoadingSpinner small /> : null}
                                            {loading ? 'Analyzing…' : '🔍 Predict Churn'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </form>
                    </>
                )}
            </main>
        </div>
    )
}

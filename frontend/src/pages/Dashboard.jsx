import { useState } from 'react'
import { useForm } from 'react-hook-form'
import axios from 'axios'
import Header from '../components/Header'
import StepIndicator from '../components/StepIndicator'
import PersonalInfo from '../components/steps/PersonalInfo'
import ServicesInfo from '../components/steps/ServicesInfo'
import AccountInfo from '../components/steps/AccountInfo'
import ResultCard from '../components/ResultCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { ActivitySquare } from 'lucide-react'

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
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
            <Header />

            <main className="max-w-3xl mx-auto px-4 py-10 animate-fade-in">

                {/* ── Results view ── */}
                {result ? (
                    <ResultCard result={result} onReset={reset} />
                ) : (
                    <>
                        <StepIndicator steps={STEPS} current={currentStep} />

                        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                            <div className="card mt-6 animate-slide-up">
                                {currentStep === 0 && <PersonalInfo form={form} />}
                                {currentStep === 1 && <ServicesInfo form={form} />}
                                {currentStep === 2 && <AccountInfo form={form} />}

                                {/* ── API Error ── */}
                                {apiError && (
                                    <div className="mt-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                                        <ActivitySquare size={16} className="mt-0.5 shrink-0" />
                                        <span>{apiError}</span>
                                    </div>
                                )}

                                {/* ── Navigation ── */}
                                <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={prevStep}
                                        disabled={currentStep === 0}
                                        className="btn-secondary disabled:opacity-30"
                                    >
                                        ← Back
                                    </button>

                                    {currentStep < STEPS.length - 1 ? (
                                        <button type="button" onClick={nextStep} className="btn-primary">
                                            Continue →
                                        </button>
                                    ) : (
                                        <button type="submit" disabled={loading} className="btn-primary">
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

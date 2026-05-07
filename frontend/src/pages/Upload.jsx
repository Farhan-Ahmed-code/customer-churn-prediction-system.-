import { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle, X, ArrowRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Upload() {
    const [file, setFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState('idle'); // 'idle' | 'uploading' | 'success'
    const [jobId, setJobId] = useState(null);
    
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    // -- Drag & Drop Handlers --
    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFileSelection(e.dataTransfer.files[0]);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            processFileSelection(e.target.files[0]);
        }
    };

    const processFileSelection = (selectedFile) => {
        // Simple validation to ensure it's a CSV
        if (selectedFile.type === 'text/csv' || selectedFile.name.endsWith('.csv')) {
            setFile(selectedFile);
            setStatus('idle');
            setProgress(0);
        } else {
            alert('Security warning: Processing expects a valid .csv file format.');
        }
    };

    const removeFile = () => {
        setFile(null);
        setStatus('idle');
        setProgress(0);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const formatBytes = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    // -- Real HTTP Upload Logic --
    const handleUpload = async () => {
        setStatus('uploading');
        setProgress(0);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const { data } = await axios.post('http://localhost:5000/api/ingestion/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setProgress(percentCompleted);
                }
            });

            setJobId(data.jobId);
            setProgress(100);
            
            // Allow progress bar to paint 100% before transition
            setTimeout(() => {
                setStatus('success');
            }, 500);

        } catch (error) {
            console.error('Upload Error:', error);
            setStatus('idle');
            alert(error?.response?.data?.error || 'Ingestion failed check backend console.');
        }
    };

    return (
        <div className="min-h-screen bg-[#111827] flex flex-col items-center justify-center p-6 text-slate-200">
            
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-slate-100 flex items-center justify-center gap-3">
                    <UploadCloud className="w-8 h-8 text-indigo-500" />
                    Batch Processing
                </h1>
                <p className="text-slate-400 mt-2 max-w-lg mx-auto">
                    Securely upload formatted customer data segments for automated bulk ML predictions.
                </p>
            </div>

            <div className="w-full max-w-2xl bg-[#0B1120] border border-slate-800 rounded-2xl shadow-2xl p-8 relative overflow-hidden">
                
                {/* ── Initial Dropzone State ── */}
                {!file && (
                    <div 
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`w-full h-64 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors duration-300 ${
                            isDragging 
                                ? 'border-indigo-500 bg-indigo-500/10' 
                                : 'border-slate-600 hover:border-slate-400 hover:bg-slate-800/30'
                        }`}
                    >
                        <div className="bg-slate-800/50 p-4 rounded-full mb-4">
                            <UploadCloud className="w-10 h-10 text-indigo-400" />
                        </div>
                        <p className="text-lg font-medium text-slate-200 mb-1">Click or drag CSV here to batch predict</p>
                        <p className="text-sm text-slate-500">Maximum file size 50MB</p>
                        
                        <input 
                            type="file" 
                            accept=".csv" 
                            ref={fileInputRef} 
                            onChange={handleFileChange} 
                            className="hidden" 
                        />
                    </div>
                )}

                {/* ── Active File Actions State ── */}
                {file && (
                    <div className="animate-fade-in flex flex-col space-y-6">
                        
                        <div className="flex items-center gap-4 bg-slate-800/40 border border-slate-700/50 p-4 rounded-xl">
                            <div className="bg-indigo-500/20 p-3 rounded-lg flex-shrink-0">
                                <FileText className="w-8 h-8 text-indigo-400" />
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <p className="text-slate-200 font-medium truncate">{file.name}</p>
                                <p className="text-slate-500 text-sm mt-0.5">{formatBytes(file.size)} &bull; CSV Format</p>
                            </div>
                            {status === 'idle' && (
                                <button 
                                    onClick={removeFile}
                                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors flex-shrink-0"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            )}
                        </div>

                        {/* Upload Mechanics */}
                        {status === 'idle' && (
                            <button 
                                onClick={handleUpload}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl transition-colors shadow-lg shadow-indigo-500/20"
                            >
                                Process Batch
                            </button>
                        )}

                        {/* Progress Phase */}
                        {status === 'uploading' && (
                            <div className="w-full space-y-3 pt-2">
                                <div className="flex justify-between text-sm font-medium">
                                    <span className="text-slate-300">Uploading and Parsing...</span>
                                    <span className="text-indigo-400">{progress}%</span>
                                </div>
                                <div className="w-full bg-slate-800 rounded-full h-2.5 shadow-inner">
                                    <div 
                                        className="bg-indigo-500 h-2.5 rounded-full transition-all duration-[200ms] ease-out" 
                                        style={{ width: `${progress}%` }}
                                    ></div>
                                </div>
                            </div>
                        )}

                        {/* Success Final Phase */}
                        {status === 'success' && (
                            <div className="pt-2 animate-slide-up flex flex-col gap-4">
                                <div className="bg-teal-500/10 border border-teal-500/20 text-teal-400 p-4 rounded-xl flex items-start gap-3">
                                    <CheckCircle className="w-6 h-6 text-teal-500 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h3 className="font-semibold text-teal-400">Processing Sequence Complete</h3>
                                        <p className="text-sm text-teal-500/80 mt-1">
                                            The machine learning model securely intercepted and processed your document data.
                                        </p>
                                        {jobId && (
                                            <div className="mt-2 text-xs bg-teal-500/20 px-2 py-1 rounded inline-block text-teal-300">
                                                Tracking Job ID: <span className="font-mono">{jobId}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <button 
                                    onClick={() => navigate('/history')}
                                    className="w-full bg-slate-700 hover:bg-slate-600 text-slate-100 font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
                                >
                                    View Database Results
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
            
        </div>
    );
}

import React, { useState, useRef, useEffect } from 'react';
import { Upload, Camera, Loader2, CheckCircle2, AlertCircle, RefreshCw, Sprout, History, ChevronDown, ChevronUp, Calendar, ExternalLink } from 'lucide-react';
import { analyzePlantDisease } from '../services/gemini';
import { PlantAnalysis } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { QuickTips } from './QuickTips';
import { CameraCapture } from './CameraCapture';
import { auth, getDiagnoses, saveDiagnosis } from '../firebase';

const GUEST_HISTORY_KEY = 'bhoomi_guest_diagnoses';

export const DiseaseDetection: React.FC<{ user: any }> = ({ user }) => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PlantAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!auth.currentUser) {
      const guestHistory = window.localStorage.getItem(GUEST_HISTORY_KEY);
      setHistory(guestHistory ? JSON.parse(guestHistory) : []);
      return;
    }
    
    console.log("Attaching diagnoses listener for user:", auth.currentUser.uid);
    const unsubscribe = getDiagnoses(auth.currentUser.uid, (data) => {
      setHistory(data);
    });

    return () => {
      console.log("Detaching diagnoses listener");
      unsubscribe();
    };
  }, [user]); // Depend on the user state to re-run when auth changes

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCapture = (imageData: string) => {
    setImage(imageData);
    setResult(null);
    setError(null);
    setIsCameraOpen(false);
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    try {
      const mimeType = image.split(";")[0].split(":")[1];
      const analysis = await analyzePlantDisease(image, mimeType);
      setResult(analysis);
      
      // Save to Firestore history
      if (auth.currentUser) {
        await saveDiagnosis(auth.currentUser.uid, analysis, image);
      } else {
        const nextEntry = {
          id: crypto.randomUUID(),
          ...analysis,
          imageUrl: image,
          createdAt: {
            seconds: Math.floor(Date.now() / 1000),
          },
        };
        const nextHistory = [nextEntry, ...history].slice(0, 12);
        setHistory(nextHistory);
        window.localStorage.setItem(GUEST_HISTORY_KEY, JSON.stringify(nextHistory));
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to analyze image. Please ensure the image is clear and try again.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    const date = new Date(timestamp.seconds * 1000);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-left max-w-2xl space-y-2">
          <h2 className="text-4xl font-bold font-serif uppercase tracking-tight">Plant Disease Detection</h2>
          <p className="text-earth-500">
            Upload a clear photo of the affected plant leaf to get an instant diagnosis and treatment plan.
          </p>
        </div>
        <button 
          onClick={() => setShowHistory(!showHistory)}
          className="flex items-center gap-2 px-6 py-3 rounded-full bg-earth-100 text-earth-700 font-bold uppercase tracking-widest text-xs hover:bg-earth-200 transition-colors"
        >
          <History size={16} />
          {showHistory ? 'Hide History' : 'View History'}
          {showHistory ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-8">
              {history.length > 0 ? (
                history.map((item) => (
                  <div key={item.id} className="card-organic p-4 flex gap-4 items-center group cursor-pointer hover:border-earth-400 transition-all" onClick={() => {
                    setResult(item);
                    setImage(item.imageUrl);
                    setShowHistory(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}>
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-earth-100 shrink-0">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.diseaseName} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Sprout size={24} className="text-earth-300" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-earth-900 truncate">{item.diseaseName}</h4>
                      <div className="flex items-center gap-1 text-[10px] text-earth-400 font-bold uppercase tracking-widest mt-1">
                        <Calendar size={10} />
                        {formatDate(item.createdAt)}
                      </div>
                    </div>
                    <ExternalLink size={16} className="text-earth-300 group-hover:text-earth-600" />
                  </div>
                ))
              ) : (
                <div className="col-span-full py-12 text-center card-organic border-dashed opacity-50">
                  <p className="font-serif italic">No past diagnoses found. Start your first analysis above!</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="card-organic space-y-6">
          {!image ? (
            <div className="flex flex-col gap-4">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-earth-300 rounded-[32px] aspect-square flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-earth-500 transition-colors bg-earth-50"
              >
                <div className="bg-white p-4 rounded-full shadow-sm">
                  <Upload className="text-earth-600 w-8 h-8" />
                </div>
                <div className="text-center">
                  <p className="font-medium text-earth-800">Click to upload or drag and drop</p>
                  <p className="text-sm text-earth-400">PNG, JPG or JPEG (max. 10MB)</p>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  className="hidden" 
                  accept="image/*"
                />
              </div>
              
              <button 
                onClick={() => setIsCameraOpen(true)}
                className="w-full py-4 bg-earth-100 text-earth-700 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-earth-200 transition-all active:scale-95"
              >
                <Camera size={20} />
                Take Photo Directly
              </button>
            </div>
          ) : (
            <div className="relative rounded-[32px] overflow-hidden aspect-square shadow-inner bg-earth-200">
              <img src={image} alt="Plant to analyze" className="w-full h-full object-cover" />
              <button 
                onClick={reset}
                className="absolute top-4 right-4 bg-white/90 backdrop-blur p-2 rounded-full shadow-md hover:bg-white transition-colors"
              >
                <RefreshCw size={20} className="text-earth-600" />
              </button>
            </div>
          )}

          <button 
            disabled={!image || loading}
            onClick={handleAnalyze}
            className="btn-organic w-full flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Analyzing Plant...
              </>
            ) : (
              <>
                <Camera size={20} />
                Start Diagnosis
              </>
            )}
          </button>
          
          {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-2xl text-sm">
              <AlertCircle size={18} />
              {error}
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {result ? (
            <motion.div 
              key="result"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="card-organic border-l-8 border-l-earth-600">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-earth-400">Diagnosis</span>
                    <h3 className="text-2xl font-bold text-earth-900">{result.diseaseName}</h3>
                  </div>
                  <div className="bg-earth-100 px-3 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle2 size={16} className="text-earth-600" />
                    <span className="text-sm font-bold text-earth-700">{Math.round(result.confidence * 100)}% Confidence</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                  <section>
                    <h4 className="font-bold text-sm uppercase tracking-wider text-earth-500 mb-3">Symptoms</h4>
                    <ul className="space-y-2">
                      {result.symptoms.map((s, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-earth-400 mt-1.5 shrink-0" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </section>
                  <section>
                    <h4 className="font-bold text-sm uppercase tracking-wider text-earth-500 mb-3">Possible Causes</h4>
                    <ul className="space-y-2">
                      {result.causes.map((c, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-earth-400 mt-1.5 shrink-0" />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              </div>

              <div className="rounded-[32px] shadow-sm p-6 bg-earth-600 text-white border-none">
                <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <Sprout size={20} />
                  Treatment & Recovery
                </h4>
                <ul className="space-y-3">
                  {result.treatment.map((t, i) => (
                    <li key={i} className="text-sm bg-white/10 p-3 rounded-xl border border-white/10">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card-organic">
                <h4 className="font-bold text-lg mb-4 text-earth-800 flex items-center gap-2">
                  <CheckCircle2 size={20} className="text-earth-600" />
                  Prevention Steps
                </h4>
                <div className="grid grid-cols-1 gap-2">
                  {result.prevention.map((p, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-earth-50 text-sm text-earth-700">
                      <div className="w-6 h-6 rounded-full bg-earth-200 flex items-center justify-center text-[10px] font-bold shrink-0">
                        {i + 1}
                      </div>
                      {p}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : loading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="card-organic animate-pulse space-y-4">
                <div className="h-4 bg-earth-100 rounded w-1/4" />
                <div className="h-8 bg-earth-100 rounded w-3/4" />
                <div className="grid grid-cols-2 gap-4 mt-8">
                  <div className="space-y-2">
                    <div className="h-4 bg-earth-100 rounded w-1/2" />
                    <div className="h-3 bg-earth-100 rounded w-full" />
                    <div className="h-3 bg-earth-100 rounded w-full" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-earth-100 rounded w-1/2" />
                    <div className="h-3 bg-earth-100 rounded w-full" />
                    <div className="h-3 bg-earth-100 rounded w-full" />
                  </div>
                </div>
              </div>
              <div className="card-organic animate-pulse h-48 bg-earth-50" />
              <div className="card-organic animate-pulse h-32 bg-earth-50" />
            </motion.div>
          ) : (
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <QuickTips />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isCameraOpen && (
          <CameraCapture 
            onCapture={handleCapture}
            onClose={() => setIsCameraOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const LeafIcon = ({ size, className }: { size: number, className?: string }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8a13 13 0 0 1-10 10Z" />
    <path d="M19 2c-1.5 3-2 3.5-7 8" />
    <path d="M7 22c-3 0-5-1-5-4 3 0 6-1 6-4" />
  </svg>
);

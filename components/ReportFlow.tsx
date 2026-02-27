import React, { useState, useEffect } from 'react';
import { ViewState, ReportCategory, AIAnalysisResult, ReportSeverity, User, ReportData } from '../types';
import { analyzeReportWithGemini } from '../services/geminiService';
import { 
    AlertTriangle, Car, Flame, Stethoscope, 
    Eye, Activity, ArrowLeft, Send, 
    Loader2, Camera, CloudOff, Wifi, ShieldCheck, AlertOctagon
} from 'lucide-react';
import LocationPicker from './LocationPicker';
import { getTranslation } from '../utils/translations';

interface ReportFlowProps {
  onBack: () => void;
  onSuccess: (report: ReportData) => void;
  user: User;
  isOnline: boolean;
}

const ReportFlow: React.FC<ReportFlowProps> = ({ onBack, onSuccess, user, isOnline }) => {
  const [step, setStep] = useState<'SELECT' | 'FORM'>('SELECT');
  const [selectedCategory, setSelectedCategory] = useState<ReportCategory | null>(null);
  
  const t = (key: string) => getTranslation(user.language, key);

  if (step === 'SELECT') {
    return (
      <div className="animate-fade-in max-w-6xl mx-auto pb-12">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {t('backToDashboard')}
        </button>
        
        <div className="mb-8 flex justify-between items-end">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">{t('hello')}, {user.name.split(' ')[0]}</h2>
                <p className="text-slate-400">{t('incidentTypePrompt')}</p>
            </div>
            {!isOnline && (
                 <div className="bg-orange-500/10 border border-orange-500/20 px-3 py-1 rounded-full text-xs font-bold text-orange-500 flex items-center gap-2">
                    <CloudOff className="w-4 h-4" /> {t('offlineMode')}
                 </div>
            )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CategoryCard 
            icon={<Car className="w-8 h-8" />} 
            title={t('trafficRoads')} 
            desc={t('trafficDesc')}
            onClick={() => { setSelectedCategory(ReportCategory.ACCIDENT); setStep('FORM'); }}
            color="text-orange-400"
            bg="bg-orange-400/10"
            borderColor="hover:border-orange-400/50"
          />
          <CategoryCard 
            icon={<AlertTriangle className="w-8 h-8" />} 
            title={t('infrastructure')} 
            desc={t('infraDesc')}
            onClick={() => { setSelectedCategory(ReportCategory.POTHOLE); setStep('FORM'); }}
            color="text-yellow-400"
            bg="bg-yellow-400/10"
            borderColor="hover:border-yellow-400/50"
          />
          <CategoryCard 
            icon={<Flame className="w-8 h-8" />} 
            title={t('fireHazards')} 
            desc={t('fireDesc')}
            onClick={() => { setSelectedCategory(ReportCategory.FIRE); setStep('FORM'); }}
            color="text-red-500"
            bg="bg-red-500/10"
            borderColor="hover:border-red-500/50"
          />
          <CategoryCard 
            icon={<Stethoscope className="w-8 h-8" />} 
            title={t('medicalHealth')} 
            desc={t('medicalDesc')}
            onClick={() => { setSelectedCategory(ReportCategory.MEDICAL); setStep('FORM'); }}
            color="text-blue-400"
            bg="bg-blue-400/10"
            borderColor="hover:border-blue-400/50"
          />
          <CategoryCard 
            icon={<Eye className="w-8 h-8" />} 
            title={t('suspiciousActivity')} 
            desc={t('suspiciousDesc')}
            onClick={() => { setSelectedCategory(ReportCategory.SUSPICIOUS); setStep('FORM'); }}
            color="text-purple-400"
            bg="bg-purple-400/10"
            borderColor="hover:border-purple-400/50"
          />
           <CategoryCard 
            icon={<Activity className="w-8 h-8" />} 
            title={t('utilityFailure')} 
            desc={t('utilityDesc')}
            onClick={() => { setSelectedCategory(ReportCategory.UTILITY); setStep('FORM'); }}
            color="text-neon-blue"
            bg="bg-neon-blue/10"
            borderColor="hover:border-neon-blue/50"
          />
        </div>
      </div>
    );
  }

  return (
    <ReportForm 
        category={selectedCategory!} 
        onBack={() => setStep('SELECT')} 
        onSuccess={onSuccess}
        user={user}
        isOnline={isOnline}
    />
  );
};

const CategoryCard = ({ icon, title, desc, onClick, color, bg, borderColor }: any) => (
    <button 
        onClick={onClick}
        className={`bg-surface-900 border border-surface-800 p-6 rounded-2xl text-left transition-all duration-300 hover:scale-[1.02] hover:bg-surface-800 hover:shadow-2xl group relative overflow-hidden ${borderColor}`}
    >
        <div className={`w-14 h-14 rounded-2xl ${bg} flex items-center justify-center mb-4 ${color} group-hover:scale-110 transition-transform duration-300`}>
            {icon}
        </div>
        <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
        
        {/* Hover Gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
    </button>
);

const ReportForm = ({ category, onBack, onSuccess, user, isOnline }: { category: ReportCategory, onBack: () => void, onSuccess: (data: ReportData) => void, user: User, isOnline: boolean }) => {
    const [description, setDescription] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
    const [location, setLocation] = useState<{lat: number, lng: number, address: string} | null>(null);
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    
    const t = (key: string) => getTranslation(user.language, key);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64 = reader.result as string;
                setImageBase64(base64);
                // Reset analysis when new image is uploaded to force re-verification
                setAiAnalysis(null);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAnalyze = async (isAutoTrigger = false) => {
        // Allow analysis if there is a description OR if there is an image (auto-trigger for verification)
        if ((!description && !isAutoTrigger) || !isOnline) return;
        
        setIsAnalyzing(true);
        try {
            // Include location context in analysis if available
            // If description is empty during auto-trigger, use a fallback context
            const descToUse = description || "Image verification request.";
            const contextDesc = location 
                ? `${descToUse} at location: ${location.address} (Goa)` 
                : `${descToUse} (Context: Goa, India)`;
            
            // Pass image to Gemini for authenticity check
            const result = await analyzeReportWithGemini(category, contextDesc, imageBase64 || undefined);
            setAiAnalysis(result);
        } catch (e) {
            console.error(e);
        } finally {
            setIsAnalyzing(false);
        }
    };

    // Auto-analyze when image is uploaded
    useEffect(() => {
        if (imageBase64 && isOnline) {
            handleAnalyze(true);
        }
    }, [imageBase64]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        const newReport: ReportData = {
            id: crypto.randomUUID(),
            category,
            description,
            location,
            image: imageBase64,
            timestamp: new Date().toISOString(),
            status: isOnline ? 'synced' : 'pending',
            aiAnalysis,
            user: user.name
        };

        onSuccess(newReport);
    };

    return (
        <div className="animate-slide-up max-w-3xl mx-auto pb-20">
             <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Change Category
            </button>

            <div className={`bg-surface-900 border ${isOnline ? 'border-surface-800' : 'border-orange-500/30'} rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden transition-colors duration-500`}>
                
                {!isOnline && (
                    <div className="absolute top-0 inset-x-0 h-1 bg-orange-500"></div>
                )}

                {/* Background decorative glow */}
                <div className={`absolute top-0 right-0 w-64 h-64 ${isOnline ? 'bg-neon-blue/5' : 'bg-orange-500/5'} rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none transition-colors duration-500`} />

                <div className="flex items-center gap-4 mb-8">
                     <div className="p-3 bg-surface-800 rounded-xl">
                        {category === ReportCategory.FIRE ? <Flame className="text-red-500 w-6 h-6" /> : 
                         category === ReportCategory.ACCIDENT ? <Car className="text-orange-400 w-6 h-6" /> :
                         <AlertTriangle className="text-neon-blue w-6 h-6" />}
                     </div>
                     <div>
                         <h2 className="text-2xl font-bold text-white">New {category} Report</h2>
                         <p className="text-sm text-slate-400">Reporting as <span className="text-neon-blue">{user.name}</span> • {user.phone}</p>
                     </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Location Section */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-300">{t('incidentLocation')}</label>
                        <LocationPicker onLocationFound={setLocation} language={user.language} />
                    </div>

                    {/* Description Section */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-300">{t('situationDetails')}</label>
                        <textarea 
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full bg-surface-950 border border-surface-700 rounded-xl p-4 text-white focus:ring-2 focus:ring-neon-blue focus:border-transparent outline-none transition-all h-32 resize-none"
                            placeholder={t('describeSituation')}
                        />
                         <div className="flex justify-between items-center mt-2">
                             <span className="text-xs text-slate-500">{description.length} characters</span>
                             {!aiAnalysis && isOnline && (
                                <button 
                                    type="button"
                                    onClick={() => handleAnalyze()}
                                    disabled={(!description && !imageBase64) || isAnalyzing}
                                    className={`px-3 py-1.5 rounded-lg bg-surface-800 border border-surface-700 text-xs font-bold text-neon-blue hover:text-cyan-300 disabled:opacity-50 flex items-center gap-2 transition-all hover:bg-surface-700 ${isAnalyzing ? 'cursor-wait' : ''}`}
                                >
                                    {isAnalyzing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Activity className="w-3 h-3" />}
                                    {imageBase64 ? t('verifyingImage') : t('aiAnalyzePriority')}
                                </button>
                             )}
                             {!isOnline && (
                                 <span className="text-xs text-orange-400 flex items-center gap-1 font-medium">
                                    <CloudOff className="w-3 h-3" /> {t('aiAnalysisUnavailable')}
                                 </span>
                             )}
                         </div>
                    </div>

                    {/* AI Analysis Result Section with Authenticity Check */}
                    {aiAnalysis && (
                        <div className={`bg-surface-950/50 border rounded-xl p-5 animate-fade-in relative overflow-hidden ${
                            !aiAnalysis.isAuthentic ? 'border-red-500/50 bg-red-500/5' : 'border-neon-blue/20'
                        }`}>
                            {!aiAnalysis.isAuthentic && (
                                <div className="absolute left-0 top-0 w-1 h-full bg-red-500" />
                            )}
                            
                            {/* Authenticity Warning */}
                            {!aiAnalysis.isAuthentic ? (
                                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-3">
                                    <AlertOctagon className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
                                    <div>
                                        <h4 className="text-sm font-bold text-red-500">{t('fakeImage')}</h4>
                                        <p className="text-xs text-slate-300 mt-1">{t('fakeImageWarning')}</p>
                                        <p className="text-xs text-red-400 mt-1 italic">Reason: {aiAnalysis.authenticityReason}</p>
                                    </div>
                                </div>
                            ) : imageBase64 ? (
                                <div className="mb-4 flex items-center gap-2 text-green-400 text-xs font-bold bg-green-500/10 p-2 rounded-lg border border-green-500/20 w-fit">
                                    <ShieldCheck className="w-4 h-4" />
                                    {t('authenticImage')}
                                </div>
                            ) : null}

                            <div className="flex items-center gap-2 mb-3">
                                <Activity className="w-4 h-4 text-neon-blue" />
                                <span className="text-sm font-bold uppercase tracking-wider text-neon-blue">{t('aiAnalysisComplete')}</span>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div className="p-3 bg-surface-900 rounded-lg border border-surface-800">
                                    <span className="text-xs text-slate-500 block">{t('severity')}</span>
                                    <span className={`text-base font-bold ${
                                        aiAnalysis.severity === ReportSeverity.CRITICAL ? 'text-red-500' :
                                        aiAnalysis.severity === ReportSeverity.HIGH ? 'text-orange-500' :
                                        aiAnalysis.severity === ReportSeverity.MEDIUM ? 'text-yellow-500' :
                                        'text-green-500'
                                    }`}>
                                        {aiAnalysis.severity}
                                    </span>
                                </div>
                                <div className="p-3 bg-surface-900 rounded-lg border border-surface-800">
                                    <span className="text-xs text-slate-500 block">{t('dispatchTime')}</span>
                                    <span className="text-base font-bold text-white">{aiAnalysis.estimatedResponseTime}</span>
                                </div>
                            </div>
                            
                            <div className="mb-3">
                                <span className="text-xs text-slate-500 block mb-1">{t('recommendedAction')}</span>
                                <p className="text-sm text-slate-300">{aiAnalysis.recommendedAction}</p>
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">{t('evidence')}</label>
                        <div className="border-2 border-dashed border-surface-700 rounded-xl p-8 flex flex-col items-center justify-center text-slate-500 hover:border-neon-blue/50 hover:bg-surface-800/50 transition-all cursor-pointer group relative overflow-hidden">
                            {/* capture="environment" prefers back camera on mobile to encourage live photos */}
                            <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" capture="environment" onChange={handleFileChange} />
                            {imageBase64 ? (
                                <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface-900">
                                     <img src={imageBase64} alt="Evidence" className="h-full object-contain" />
                                     <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <p className="text-white font-bold">{t('changeImage')}</p>
                                     </div>
                                </div>
                            ) : (
                                <>
                                    <Camera className="w-8 h-8 mb-2 group-hover:text-neon-blue transition-colors" />
                                    <span className="text-sm">{t('uploadPhoto')}</span>
                                </>
                            )}
                        </div>
                    </div>

                    <button 
                        type="submit"
                        disabled={!location || !description || (aiAnalysis && !aiAnalysis.isAuthentic)}
                        className={`w-full font-bold py-4 rounded-xl shadow-lg transition-all transform hover:scale-[1.01] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                            isOnline 
                            ? (aiAnalysis && !aiAnalysis.isAuthentic) ? 'bg-red-500 text-white cursor-not-allowed' : 'bg-gradient-to-r from-neon-blue to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-surface-950 shadow-neon-blue/20' 
                            : 'bg-orange-500 text-white hover:bg-orange-600 shadow-orange-500/20'
                        }`}
                    >
                        {isOnline ? (
                            (aiAnalysis && !aiAnalysis.isAuthentic) ? <><AlertOctagon className="w-5 h-5" /> Image Verification Failed</> : <><Send className="w-5 h-5" /> {t('submitReport')}</>
                        ) : (
                            <><CloudOff className="w-5 h-5" /> {t('saveOffline')}</>
                        )}
                    </button>
                    {!isOnline && (
                        <p className="text-center text-xs text-slate-500">{t('autoSubmit')}</p>
                    )}
                </form>
            </div>
        </div>
    );
};

export default ReportFlow;
import React, { useState, useMemo } from 'react';
import { ViewState, ReportData, ReportSeverity } from '../types';
import { AlertTriangle, Car, Flame, Stethoscope, Eye, Activity, Filter, Clock, MapPin, CheckCircle2, CloudOff, ThumbsUp, ArrowUpDown, RefreshCw, X, Check, Eye as ViewIcon, Timer, CheckCircle, CircleDot, Award } from 'lucide-react';
import { getTranslation } from '../utils/translations';

interface LiveReportsProps {
    reports: ReportData[];
    onNavigate: (view: ViewState) => void;
    isOnline: boolean;
    language?: string;
    onResolve?: (id: string) => void;
}

type SortOption = 'NEWEST' | 'OLDEST' | 'SEVERITY';

const LiveReports: React.FC<LiveReportsProps> = ({ reports, onNavigate, isOnline, language, onResolve }) => {
    const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'SYNCED' | 'RESOLVED'>('ALL');
    const [sort, setSort] = useState<SortOption>('NEWEST');
    const [confirmId, setConfirmId] = useState<string | null>(null);
    const [trackingReportId, setTrackingReportId] = useState<string | null>(null);

    const t = (key: string) => getTranslation(language, key);

    const counts = {
        ALL: reports.length,
        PENDING: reports.filter(r => r.status === 'pending').length,
        SYNCED: reports.filter(r => r.status === 'synced').length,
        RESOLVED: reports.filter(r => r.status === 'resolved').length
    };

    const getSeverityWeight = (severity?: string) => {
        switch (severity) {
            case ReportSeverity.CRITICAL: return 4;
            case ReportSeverity.HIGH: return 3;
            case ReportSeverity.MEDIUM: return 2;
            case ReportSeverity.LOW: return 1;
            default: return 0;
        }
    };

    const processedReports = useMemo(() => {
        let result = reports.filter(r => {
            if (filter === 'ALL') return true;
            if (filter === 'PENDING') return r.status === 'pending';
            if (filter === 'SYNCED') return r.status === 'synced';
            if (filter === 'RESOLVED') return r.status === 'resolved';
            return true;
        });

        result.sort((a, b) => {
            if (sort === 'NEWEST') {
                return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
            } else if (sort === 'OLDEST') {
                return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
            } else if (sort === 'SEVERITY') {
                return getSeverityWeight(b.aiAnalysis?.severity) - getSeverityWeight(a.aiAnalysis?.severity);
            }
            return 0;
        });

        return result;
    }, [reports, filter, sort]);

    const handleConfirmResolve = () => {
        if (confirmId && onResolve) {
            onResolve(confirmId);
            setConfirmId(null);
        }
    };

    const getIcon = (category: string) => {
        switch (category) {
            case 'FIRE': return <Flame className="w-5 h-5 text-red-500" />;
            case 'ACCIDENT': return <Car className="w-5 h-5 text-orange-400" />;
            case 'MEDICAL': return <Stethoscope className="w-5 h-5 text-blue-400" />;
            case 'SUSPICIOUS': return <Eye className="w-5 h-5 text-purple-400" />;
            case 'UTILITY': return <Activity className="w-5 h-5 text-neon-blue" />;
            default: return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
        }
    };

    const activeReport = trackingReportId ? reports.find(r => r.id === trackingReportId) : null;

    return (
        <div className="animate-fade-in max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col relative">
            
            {/* Confirmation Modal */}
            {confirmId && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-surface-950/80 backdrop-blur-sm rounded-2xl">
                    <div className="bg-surface-900 border border-surface-700 p-6 rounded-2xl max-w-sm w-full shadow-2xl animate-scale-up">
                        <h3 className="text-xl font-bold text-white mb-2">{t('confirmResolution')}</h3>
                        <p className="text-slate-400 mb-6">{t('confirmText')}</p>
                        <div className="flex gap-3 justify-end">
                            <button 
                                onClick={() => setConfirmId(null)}
                                className="px-4 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-surface-800 transition-colors"
                            >
                                {t('cancel')}
                            </button>
                            <button 
                                onClick={handleConfirmResolve}
                                className="px-4 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white font-bold transition-colors flex items-center gap-2"
                            >
                                <Check className="w-4 h-4" /> {t('confirm')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Tracking Status Modal */}
            {activeReport && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-950/90 backdrop-blur-md p-4">
                    <div className="bg-surface-900 border border-surface-700 w-full max-w-lg rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-scale-up">
                        <div className="p-6 border-b border-surface-800 flex justify-between items-center bg-surface-800/50 rounded-t-2xl">
                            <div>
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    {activeReport.status === 'resolved' ? (
                                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                                    ) : (
                                        <Activity className="w-5 h-5 text-neon-blue" />
                                    )}
                                    {activeReport.status === 'resolved' ? t('caseResolved') : t('trackStatus')}
                                </h2>
                                <p className="text-xs text-slate-400">ID: #{activeReport.id.slice(-6).toUpperCase()}</p>
                            </div>
                            <button onClick={() => setTrackingReportId(null)} className="p-2 hover:bg-surface-700 rounded-full text-slate-400 hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        
                        <div className="p-6 overflow-y-auto">
                            {/* Comparison Progress Bar */}
                            <div className="mb-8">
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-sm font-bold text-white">{t('progressReport')}</span>
                                    <span className={`text-2xl font-bold ${activeReport.status === 'resolved' ? 'text-green-500' : 'text-neon-blue'}`}>{activeReport.progress || 0}%</span>
                                </div>
                                <div className="h-4 bg-surface-800 rounded-full overflow-hidden relative border border-surface-700">
                                    <div 
                                        className={`h-full transition-all duration-1000 ease-out ${activeReport.status === 'resolved' ? 'bg-gradient-to-r from-green-400 to-green-600' : 'bg-gradient-to-r from-neon-blue to-blue-500'}`}
                                        style={{ width: `${activeReport.progress || 0}%` }}
                                    ></div>
                                </div>
                                <div className="flex justify-between mt-2 text-xs">
                                    <div className={`${activeReport.status === 'resolved' ? 'text-green-500' : 'text-neon-blue'} font-semibold`}>{t('accomplished')}</div>
                                    <div className="text-slate-500 font-semibold">{t('remaining')}</div>
                                </div>
                            </div>

                            {/* Stats Grid */}
                            <div className="grid grid-cols-2 gap-4 mb-8">
                                <div className="bg-surface-950 p-4 rounded-xl border border-surface-800">
                                    <div className="flex items-center gap-2 mb-1 text-slate-400 text-xs uppercase font-bold">
                                        <Timer className="w-4 h-4" /> {activeReport.status === 'resolved' ? t('totalTimeTaken') : t('completionEst')}
                                    </div>
                                    <div className="text-lg font-bold text-white">
                                        {activeReport.status === 'resolved' ? activeReport.completionDuration : activeReport.estimatedCompletionTime || t('calculating')}
                                    </div>
                                </div>
                                <div className="bg-surface-950 p-4 rounded-xl border border-surface-800">
                                    <div className="flex items-center gap-2 mb-1 text-slate-400 text-xs uppercase font-bold">
                                        {activeReport.status === 'resolved' ? <Award className="w-4 h-4 text-yellow-500" /> : <Activity className="w-4 h-4" />} 
                                        {activeReport.status === 'resolved' ? t('impactReward') : t('currentStatus')}
                                    </div>
                                    <div className={`text-lg font-bold ${activeReport.status === 'resolved' ? 'text-yellow-500' : 'text-orange-500'}`}>
                                        {activeReport.status === 'resolved' ? `+${activeReport.pointsEarned || 0} ${t('credits')}` : t('inProgress')}
                                    </div>
                                </div>
                            </div>

                            {/* Timeline */}
                            <div>
                                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-slate-400" /> {t('timeline')}
                                </h3>
                                <div className="space-y-0 relative pl-4 border-l-2 border-surface-800">
                                    {activeReport.statusUpdates?.map((update, idx) => (
                                        <div key={idx} className="relative pb-6 last:pb-0 pl-6 group">
                                            <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 ${idx === 0 ? 'bg-neon-blue border-neon-blue' : 'bg-surface-900 border-surface-600'} flex items-center justify-center`}>
                                                {idx === 0 && activeReport.status !== 'resolved' && <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />}
                                                {activeReport.status === 'resolved' && idx === 0 && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                                            </div>
                                            <div className="bg-surface-800/50 p-3 rounded-lg border border-surface-800/50 hover:border-surface-700 transition-colors">
                                                <p className="text-sm font-medium text-white mb-1">{update.message}</p>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-xs text-slate-500">{new Date(update.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                                    <span className="text-[10px] font-bold bg-surface-950 px-2 py-0.5 rounded text-slate-400">{update.progress}%</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {(!activeReport.statusUpdates || activeReport.statusUpdates.length === 0) && (
                                        <p className="text-sm text-slate-500 pl-6 italic">{t('noUpdates')}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 shrink-0">
                <div>
                    <h1 className="text-2xl font-bold text-white">{t('liveIncidentFeed')}</h1>
                    <p className="text-slate-400 text-sm">{t('realTimeReports')}</p>
                </div>

                <div className="flex items-center gap-2">
                    <div className="relative group">
                        <button className="flex items-center gap-2 px-3 py-2 bg-surface-900 border border-surface-800 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-colors">
                            <ArrowUpDown className="w-3 h-3" />
                            {sort === 'NEWEST' ? t('newest') : sort === 'OLDEST' ? t('oldest') : t('severity')}
                        </button>
                        <div className="absolute right-0 top-full mt-2 w-32 bg-surface-900 border border-surface-800 rounded-xl shadow-xl overflow-hidden hidden group-hover:block z-50">
                            <button onClick={() => setSort('NEWEST')} className="w-full text-left px-4 py-2 text-xs hover:bg-surface-800 text-slate-300 hover:text-white">{t('newest')}</button>
                            <button onClick={() => setSort('OLDEST')} className="w-full text-left px-4 py-2 text-xs hover:bg-surface-800 text-slate-300 hover:text-white">{t('oldest')}</button>
                            <button onClick={() => setSort('SEVERITY')} className="w-full text-left px-4 py-2 text-xs hover:bg-surface-800 text-slate-300 hover:text-white">{t('severity')}</button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex bg-surface-900 p-1 rounded-xl border border-surface-800 overflow-x-auto mb-4 shrink-0 no-scrollbar">
                <button 
                    onClick={() => setFilter('ALL')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${filter === 'ALL' ? 'bg-surface-800 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    {t('all')} ({counts.ALL})
                </button>
                <button 
                    onClick={() => setFilter('RESOLVED')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1 ${filter === 'RESOLVED' ? 'bg-green-500/20 text-green-400' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    <CheckCircle2 className="w-3 h-3" /> {t('resolved')} ({counts.RESOLVED})
                </button>
                <button 
                    onClick={() => setFilter('SYNCED')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${filter === 'SYNCED' ? 'bg-surface-800 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    {t('verified')} ({counts.SYNCED})
                </button>
                <button 
                    onClick={() => setFilter('PENDING')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1 ${filter === 'PENDING' ? 'bg-orange-500/20 text-orange-400' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    <CloudOff className="w-3 h-3" /> {t('pending')} ({counts.PENDING})
                </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-2 pb-4">
                {processedReports.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                        <Activity className="w-12 h-12 mb-4 opacity-20" />
                        <p>{t('noReports')}</p>
                    </div>
                ) : (
                    processedReports.map((report) => (
                        <div 
                            key={report.id} 
                            className={`bg-surface-900 border rounded-xl p-5 transition-all hover:scale-[1.01] ${
                                report.status === 'pending' 
                                    ? 'border-orange-500/50 shadow-[0_0_15px_rgba(249,115,22,0.1)]' 
                                    : report.status === 'resolved'
                                    ? 'border-green-500/30 shadow-[0_0_15px_rgba(34,197,94,0.1)]'
                                    : 'border-surface-800 hover:border-surface-700'
                            }`}
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-lg ${report.status === 'resolved' ? 'bg-green-500/10' : 'bg-surface-800'}`}>
                                        {report.status === 'resolved' ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : getIcon(report.category)}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-white text-sm">{report.category}</h3>
                                            
                                            {report.status === 'pending' && (
                                                <span className={`text-[10px] px-2 py-0.5 rounded-full border flex items-center gap-1 transition-all ${
                                                    isOnline 
                                                        ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' 
                                                        : 'bg-orange-500/20 text-orange-400 border-orange-500/20'
                                                }`}>
                                                    {isOnline ? (
                                                        <><RefreshCw className="w-3 h-3 animate-spin" /> {t('syncing')}</>
                                                    ) : (
                                                        <><CloudOff className="w-3 h-3" /> {t('queued')}</>
                                                    )}
                                                </span>
                                            )}
                                            {report.status === 'synced' && (
                                                <span className="text-[10px] bg-surface-800 text-slate-400 px-2 py-0.5 rounded-full">
                                                    ID: #{report.id.slice(-4)}
                                                </span>
                                            )}
                                             {report.status === 'resolved' && (
                                                <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full border border-green-500/20 font-bold">
                                                    {t('resolved').toUpperCase()}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                                            <MapPin className="w-3 h-3" />
                                            {report.location?.address || t('unknownLocation')}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right flex flex-col items-end gap-1">
                                    {report.status !== 'resolved' && (
                                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                                            report.aiAnalysis?.severity === ReportSeverity.CRITICAL ? 'bg-red-500/10 text-red-500' :
                                            report.aiAnalysis?.severity === ReportSeverity.HIGH ? 'bg-orange-500/10 text-orange-500' :
                                            'bg-blue-500/10 text-blue-500'
                                        }`}>
                                            {report.aiAnalysis?.severity || t('pendingAI')}
                                        </span>
                                    )}
                                    <p className="text-[10px] text-slate-500 flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {new Date(report.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </p>
                                    
                                    <div className="flex gap-2 mt-1">
                                        {/* Track Status Button - Shows for both synced and resolved */}
                                        {report.status !== 'pending' && isOnline && (
                                            <button 
                                                onClick={() => setTrackingReportId(report.id)}
                                                className={`px-2 py-1 text-[10px] font-bold rounded-md transition-all flex items-center gap-1 ${
                                                    report.status === 'resolved' 
                                                    ? 'bg-surface-800 text-green-500 hover:bg-green-500/10 border border-green-500/20' 
                                                    : 'bg-surface-800 text-neon-blue hover:bg-neon-blue/10 border border-neon-blue/20'
                                                }`}
                                            >
                                                {report.status === 'resolved' ? <CheckCircle2 className="w-3 h-3" /> : <Activity className="w-3 h-3" />}
                                                {report.status === 'resolved' ? t('viewDetails') : t('trackStatus')}
                                            </button>
                                        )}

                                        {/* Resolve Action Button - Only for active synced reports */}
                                        {report.status === 'synced' && isOnline && (
                                            <button 
                                                onClick={() => setConfirmId(report.id)}
                                                className="px-2 py-1 text-[10px] font-bold bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white border border-green-500/20 rounded-md transition-all flex items-center gap-1"
                                            >
                                                <CheckCircle2 className="w-3 h-3" /> {t('markResolved')}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                            
                            <p className="text-slate-300 text-sm mb-4 line-clamp-2 pl-12">
                                {report.description}
                            </p>

                            {report.aiAnalysis && report.status !== 'resolved' && (
                                <div className="bg-surface-950/50 rounded-lg p-3 ml-12 border border-surface-800">
                                    <p className="text-xs text-neon-blue font-semibold mb-1">{t('aiRecommendation')}</p>
                                    <p className="text-xs text-slate-400">{report.aiAnalysis.recommendedAction}</p>
                                </div>
                            )}

                             {report.status === 'resolved' && (
                                <div className="mt-3 ml-12 text-xs flex justify-between items-center gap-2 bg-surface-950/50 p-3 rounded-lg border border-surface-800">
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <Clock className="w-3 h-3" />
                                        <span>{t('took')} {report.completionDuration || 'Unknown'}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-yellow-500 font-bold bg-yellow-500/10 px-2 py-1 rounded">
                                        <Award className="w-3 h-3" />
                                        +{report.pointsEarned || 0} {t('credits')}
                                    </div>
                                </div>
                            )}

                            {report.status === 'pending' && (
                                <div className={`mt-3 ml-12 text-xs flex items-center gap-2 p-2 rounded-lg transition-colors duration-500 ${
                                    isOnline 
                                        ? 'bg-blue-500/5 text-blue-400 animate-pulse-slow' 
                                        : 'bg-orange-500/5 text-orange-400'
                                }`}>
                                    {isOnline ? (
                                        <>
                                            <RefreshCw className="w-3 h-3 animate-spin" />
                                            <span>{t('uploading')}</span>
                                        </>
                                    ) : (
                                        <>
                                            <CloudOff className="w-3 h-3" />
                                            <span>{t('waitingConnection')}</span>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default LiveReports;
import React, { useState, useMemo } from 'react';
import { AlertTriangle, Flame, Stethoscope, Car, AlertOctagon, Activity, MapPin, Calendar, Clock, Shield, Search } from 'lucide-react';
import { ViewState, ReportData, ReportSeverity } from '../types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import { getTranslation } from '../utils/translations';

interface DashboardProps {
  onNavigate: (view: ViewState) => void;
  localityName: string;
  setLocality: (loc: string) => void;
  language?: string;
  reports: ReportData[];
}

const dailyData = [
  { name: '00:00', reports: 12 },
  { name: '04:00', reports: 5 },
  { name: '08:00', reports: 34 },
  { name: '12:00', reports: 56 },
  { name: '16:00', reports: 45 },
  { name: '20:00', reports: 23 },
  { name: '23:59', reports: 18 },
];

const weeklyData = [
  { name: 'Mon', reports: 145 },
  { name: 'Tue', reports: 132 },
  { name: 'Wed', reports: 189 },
  { name: 'Thu', reports: 210 },
  { name: 'Fri', reports: 178 },
  { name: 'Sat', reports: 245 },
  { name: 'Sun', reports: 190 },
];

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, localityName, setLocality, language, reports }) => {
  const [chartView, setChartView] = useState<'daily' | 'weekly'>('daily');
  const [searchInput, setSearchInput] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const t = (key: string) => getTranslation(language, key);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
        setLocality(searchInput);
        setShowSearch(false);
        setSearchInput("");
    }
  };

  // Calculate stats based on current locality
  const stats = useMemo(() => {
    // Basic filter to see if report is in the general area string (case insensitive)
    // In a real app, this would be a geospatial query or strict ID match
    const locLower = localityName.toLowerCase().split(',')[0]; 
    const relevantReports = reports.filter(r => 
        r.location?.address?.toLowerCase().includes(locLower) || 
        // fallback: if locality is very generic like "Goa", include everything
        localityName.toLowerCase().includes('goa')
    );

    const active = relevantReports.filter(r => r.status === 'pending' || r.status === 'synced').length;
    
    // Resolved today
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const resolvedTodayCount = relevantReports.filter(r => 
        r.status === 'resolved' && new Date(r.timestamp).getTime() >= todayStart
    ).length;

    const critical = relevantReports.filter(r => r.aiAnalysis?.severity === ReportSeverity.CRITICAL && r.status !== 'resolved').length;

    // Fake trend logic based on even/odd active count
    const trendActive = active > 5 ? "+" + Math.floor(active/5) + "%" : "-2%";
    const trendResolved = resolvedTodayCount > 2 ? "+" + (resolvedTodayCount*2) + "%" : "0%";

    return {
        active,
        resolvedToday: resolvedTodayCount,
        critical,
        trendActive,
        trendResolved
    };
  }, [reports, localityName]);

  return (
    <div className="space-y-8 animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="w-full md:w-auto">
          <div className="flex items-center gap-2 text-neon-blue mb-1">
             <MapPin className="w-4 h-4" />
             <span className="text-sm font-bold uppercase tracking-wider">{t('localityOverview')}</span>
          </div>
          
          <div className="flex items-center gap-3">
             <h1 className="text-3xl font-bold text-white tracking-tight truncate max-w-md">{localityName}</h1>
             <button 
                onClick={() => setShowSearch(!showSearch)}
                className="p-2 bg-surface-900 border border-surface-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                title={t('changeLocation')}
             >
                <Search className="w-4 h-4" />
             </button>
          </div>
          
          {showSearch && (
              <form onSubmit={handleSearch} className="mt-2 flex gap-2 animate-slide-up">
                  <input 
                    type="text" 
                    placeholder={t('searchLocality')}
                    className="bg-surface-900 border border-surface-700 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-neon-blue w-full md:w-64"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    autoFocus
                  />
                  <button type="submit" className="bg-neon-blue text-surface-950 px-4 py-2 rounded-lg text-sm font-bold hover:bg-cyan-300">
                      {t('changeLocation')}
                  </button>
              </form>
          )}

          <p className="text-slate-400 mt-1">{t('realTimeReports')}</p>
        </div>
        <div className="flex items-center gap-3 bg-surface-900 p-2 rounded-lg border border-surface-800">
            <button 
                onClick={() => setChartView('daily')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${chartView === 'daily' ? 'bg-neon-blue text-surface-950' : 'text-slate-400 hover:text-white'}`}
            >
                {t('hours24')}
            </button>
            <button 
                onClick={() => setChartView('weekly')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${chartView === 'weekly' ? 'bg-neon-blue text-surface-950' : 'text-slate-400 hover:text-white'}`}
            >
                {t('days7')}
            </button>
        </div>
      </header>

      {/* Live Map Widget */}
      <div className="w-full h-64 bg-surface-900 rounded-2xl overflow-hidden border border-surface-800 relative shadow-xl group">
        <iframe 
            width="100%" 
            height="100%" 
            frameBorder="0" 
            style={{border:0, filter: 'invert(90%) hue-rotate(180deg) contrast(90%)'}} 
            src={`https://www.google.com/maps?q=${encodeURIComponent(localityName)}&output=embed`} 
            allowFullScreen
            loading="lazy"
            title="Locality Map"
            className="opacity-70 group-hover:opacity-100 transition-opacity duration-500"
        ></iframe>
        <div className="absolute bottom-4 left-4 bg-surface-950/80 backdrop-blur px-3 py-1.5 rounded-lg border border-neon-blue/30 flex items-center gap-2">
            <div className="w-2 h-2 bg-neon-red rounded-full animate-pulse"></div>
            <span className="text-xs font-bold text-white uppercase tracking-wider">{t('liveMap')}</span>
        </div>
      </div>

      {/* Key Metrics - Dynamic */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
            label={t('activeIncidents')} 
            value={stats.active.toString()} 
            trend={stats.trendActive} 
            icon={<Activity className="text-neon-blue" />} 
            onClick={() => onNavigate('LIVE_REPORTS')}
        />
        <StatCard 
            label={t('resolvedToday')} 
            value={stats.resolvedToday.toString()} 
            trend={stats.trendResolved} 
            icon={<Shield className="text-neon-green" />} 
        />
        <StatCard 
            label={t('avgResponse')} 
            value="12m" 
            trend="-2%" 
            icon={<Car className="text-orange-400" />} 
        />
        <StatCard 
            label={t('criticalAlerts')} 
            value={stats.critical.toString()} 
            trend={stats.critical > 0 ? "+1" : "0"} 
            isNegative 
            icon={<AlertOctagon className="text-neon-red" />} 
            onClick={() => onNavigate('LIVE_REPORTS')}
        />
      </div>

      {/* Main Action Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-surface-900 border border-surface-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    {chartView === 'daily' ? <Clock className="w-5 h-5 text-neon-blue" /> : <Calendar className="w-5 h-5 text-neon-blue" />}
                    {chartView === 'daily' ? t('hourlyVolume') : t('weeklyTrends')}
                </h3>
            </div>
            
            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    {chartView === 'daily' ? (
                        <AreaChart data={dailyData}>
                            <defs>
                                <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00f3ff" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#00f3ff" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                            <XAxis dataKey="name" stroke="#64748b" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748b" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                                itemStyle={{ color: '#00f3ff' }}
                            />
                            <Area type="monotone" dataKey="reports" stroke="#00f3ff" strokeWidth={3} fillOpacity={1} fill="url(#colorReports)" />
                        </AreaChart>
                    ) : (
                        <BarChart data={weeklyData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                            <XAxis dataKey="name" stroke="#64748b" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748b" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                            <Tooltip 
                                cursor={{fill: '#1e293b'}}
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                                itemStyle={{ color: '#00f3ff' }}
                            />
                            <Bar dataKey="reports" fill="#00f3ff" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    )}
                </ResponsiveContainer>
            </div>
        </div>

        {/* Quick Report Section */}
        <div className="bg-gradient-to-br from-surface-900 to-surface-800 border border-surface-800 rounded-2xl p-6 shadow-xl flex flex-col">
            <h3 className="text-lg font-semibold text-white mb-4">{t('quickReport')}</h3>
            <p className="text-slate-400 text-sm mb-6">Report an issue immediately. AI assistance will categorize and prioritize your request.</p>
            
            <button 
                onClick={() => onNavigate('REPORT_SELECT')}
                className="mt-auto w-full bg-neon-blue text-surface-950 font-bold py-4 rounded-xl hover:bg-cyan-300 transition-all hover:scale-[1.02] shadow-[0_0_20px_rgba(0,243,255,0.3)] flex items-center justify-center gap-2"
            >
                <AlertTriangle className="w-5 h-5" />
                {t('startNewReport')}
            </button>

            <div className="mt-4 grid grid-cols-2 gap-3">
                 <button className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all flex flex-col items-center justify-center gap-1 group">
                    <Flame className="w-6 h-6 group-hover:animate-pulse" />
                    <span className="text-xs font-semibold">{t('fire')}</span>
                 </button>
                 <button className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-500 hover:bg-blue-500 hover:text-white transition-all flex flex-col items-center justify-center gap-1 group">
                    <Stethoscope className="w-6 h-6" />
                    <span className="text-xs font-semibold">{t('medical')}</span>
                 </button>
            </div>
        </div>
      </div>
    </div>
  );
};

// Helper components
const StatCard = ({ label, value, trend, isNegative, icon, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`w-full text-left bg-surface-900 border border-surface-800 p-5 rounded-xl transition-all duration-200 ${onClick ? 'hover:border-neon-blue/50 hover:bg-surface-800 cursor-pointer' : ''}`}
  >
    <div className="flex justify-between items-start mb-2">
      <div className="p-2 bg-surface-800 rounded-lg">{icon}</div>
      <span className={`text-xs font-bold px-2 py-1 rounded-full ${isNegative ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}`}>
        {trend}
      </span>
    </div>
    <div className="text-2xl font-bold text-white">{value}</div>
    <div className="text-sm text-slate-500">{label}</div>
  </button>
);

export default Dashboard;
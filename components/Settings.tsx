import React from 'react';
import { Wifi, WifiOff, Bell, User as UserIcon, Shield, Database, ArrowLeft, Award, Languages, History, ArrowUpRight, ArrowDownLeft, ShoppingBag, Zap, Ticket, Bus } from 'lucide-react';
import { AppSettings, User } from '../types';
import { getTranslation } from '../utils/translations';

interface SettingsProps {
    settings: AppSettings;
    onToggleSetting: (key: keyof AppSettings) => void;
    user: User | null;
    onBack: () => void;
    onUpdateLanguage: (lang: string) => void;
    onRedeemPoints?: (cost: number, item: string) => void;
    onLogout: () => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onToggleSetting, user, onBack, onUpdateLanguage, onRedeemPoints, onLogout }) => {
    const t = (key: string) => getTranslation(user?.language, key);

    const redeemItems = [
        { id: 1, name: t('busPass'), cost: 50, icon: <Bus className="w-6 h-6" />, color: "text-blue-400", bg: "bg-blue-400/10" },
        { id: 2, name: t('elecBill'), cost: 200, icon: <Zap className="w-6 h-6" />, color: "text-yellow-400", bg: "bg-yellow-400/10" },
        { id: 3, name: t('cinemaVoucher'), cost: 150, icon: <Ticket className="w-6 h-6" />, color: "text-purple-400", bg: "bg-purple-400/10" },
        { id: 4, name: t('giftCard'), cost: 500, icon: <ShoppingBag className="w-6 h-6" />, color: "text-pink-400", bg: "bg-pink-400/10" },
    ];

    return (
        <div className="animate-fade-in max-w-4xl mx-auto pb-10">
             <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors">
                <ArrowLeft className="w-4 h-4" /> {t('backToDashboard')}
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Profile & Settings */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Profile Card */}
                    <div className="bg-surface-900 border border-surface-800 rounded-2xl p-6">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-neon-blue to-blue-600 flex items-center justify-center text-white text-xl font-bold shadow-lg">
                                {user?.name.charAt(0)}
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white">{user?.name}</h3>
                                <p className="text-slate-400 text-xs">{user?.phone}</p>
                                <p className="text-slate-500 text-[10px] mt-0.5">{user?.address}</p>
                            </div>
                        </div>
                        <div className="pt-4 border-t border-surface-800">
                             <div className="flex justify-between items-center mb-2">
                                <span className="text-xs text-slate-400">{t('civicRewards')}</span>
                                <Award className="w-4 h-4 text-yellow-500" />
                             </div>
                             <div className="text-2xl font-bold text-white">{user?.rewards || 0} <span className="text-xs font-normal text-slate-500">{t('pts')}</span></div>
                        </div>
                    </div>

                    {/* Settings Toggles */}
                    <div className="bg-surface-900 border border-surface-800 rounded-2xl p-4 space-y-4">
                         {/* Language Selection */}
                        <div>
                             <div className="flex items-center gap-2 mb-2 text-slate-300">
                                <Languages className="w-4 h-4" />
                                <span className="text-sm font-semibold">{t('languagePref')}</span>
                             </div>
                            <select
                                className="w-full bg-surface-950 border border-surface-700 text-white text-sm rounded-lg focus:ring-neon-blue focus:border-neon-blue block p-2.5 outline-none"
                                value={user?.language || 'English'}
                                onChange={(e) => onUpdateLanguage(e.target.value)}
                            >
                                <option value="English">English</option>
                                <option value="Hindi">Hindi</option>
                                <option value="Konkani">Konkani</option>
                                <option value="Marathi">Marathi</option>
                            </select>
                        </div>

                         {/* Offline Toggle */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-slate-300">
                                {settings.simulateOffline ? <WifiOff className="w-4 h-4 text-orange-500" /> : <Wifi className="w-4 h-4" />}
                                <span className="text-sm font-semibold">{t('simulateOffline')}</span>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    className="sr-only peer" 
                                    checked={settings.simulateOffline}
                                    onChange={() => onToggleSetting('simulateOffline')}
                                />
                                <div className="w-9 h-5 bg-surface-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-neon-blue"></div>
                            </label>
                        </div>
                    </div>

                    {/* Sign Out Button */}
                    <button 
                        onClick={onLogout}
                        className="w-full flex items-center justify-center gap-2 p-4 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all font-bold border border-red-500/20"
                    >
                        <ArrowLeft className="w-5 h-5 rotate-180" />
                        {t('signOut')}
                    </button>
                </div>

                {/* Right Column: Rewards Marketplace */}
                <div className="lg:col-span-2">
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                        <ShoppingBag className="w-6 h-6 text-neon-purple" />
                        {t('rewardsMarketplace')}
                    </h2>

                    {/* Marketplace Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                        {redeemItems.map((item) => (
                            <div key={item.id} className="bg-surface-900 border border-surface-800 rounded-xl p-5 hover:border-surface-600 transition-all group relative overflow-hidden">
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`p-3 rounded-xl ${item.bg} ${item.color} group-hover:scale-110 transition-transform`}>
                                        {item.icon}
                                    </div>
                                    <span className="bg-surface-950 text-yellow-500 text-xs font-bold px-2 py-1 rounded-lg border border-yellow-500/20">
                                        {item.cost} {t('pts')}
                                    </span>
                                </div>
                                <h4 className="font-bold text-white mb-1">{item.name}</h4>
                                <p className="text-xs text-slate-500 mb-4">{t('redeemInstantly')}</p>
                                
                                <button 
                                    onClick={() => onRedeemPoints && onRedeemPoints(item.cost, item.name)}
                                    disabled={!user?.rewards || user.rewards < item.cost}
                                    className="w-full py-2 bg-surface-800 hover:bg-neon-blue hover:text-surface-950 text-white rounded-lg text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-surface-800 disabled:hover:text-white"
                                >
                                    {(!user?.rewards || user.rewards < item.cost) ? t('insufficientPoints') : t('redeemNow')}
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Transaction History */}
                    <div className="bg-surface-900 border border-surface-800 rounded-2xl p-6">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <History className="w-4 h-4" /> {t('transactionHistory')}
                        </h3>
                        <div className="space-y-2 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                            {user?.rewardHistory && user.rewardHistory.length > 0 ? (
                                user.rewardHistory.map((txn) => (
                                    <div key={txn.id} className="bg-surface-950/50 p-4 rounded-xl border border-surface-800 flex items-center justify-between hover:bg-surface-800/50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className={`p-2 rounded-full ${txn.type === 'EARNED' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                                {txn.type === 'EARNED' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                                            </div>
                                            <div>
                                                <p className="text-sm text-white font-bold">{txn.description}</p>
                                                <p className="text-xs text-slate-500">{new Date(txn.timestamp).toLocaleDateString(undefined, {month:'short', day:'numeric'})} • {new Date(txn.timestamp).toLocaleTimeString(undefined, {hour:'2-digit', minute:'2-digit'})}</p>
                                            </div>
                                        </div>
                                        <span className={`text-sm font-bold ${txn.type === 'EARNED' ? 'text-green-500' : 'text-red-500'}`}>
                                            {txn.type === 'EARNED' ? '+' : '-'}{txn.amount}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-slate-500 text-sm italic">
                                    {t('noHistory')}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
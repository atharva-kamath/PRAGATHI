import React, { useState } from 'react';
import { Shield, MapPin, Phone, User as UserIcon, ArrowRight, Languages, Users } from 'lucide-react';
import { User, RewardTransaction } from '../types';
import { getTranslation } from '../utils/translations';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    language: 'English' // Default
  });

  const t = (key: string) => getTranslation(formData.language, key);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.phone) {
      // Ensure rewards are explicitly 0 for new manual logins
      onLogin({
          ...formData,
          rewards: 0,
          rewardHistory: []
      });
    }
  };

  const handleDemoLogin = (profile: number) => {
      let demoUser: User;
      const now = new Date().toISOString();
      const yesterday = new Date(Date.now() - 86400000).toISOString();
      const lastWeek = new Date(Date.now() - 604800000).toISOString();

      if (profile === 1) {
          // High Achiever
          demoUser = {
              name: "Riya Fernandes",
              phone: "9822112233",
              address: "Panaji, North Goa",
              language: "English",
              rewards: 1250,
              rewardHistory: [
                  { id: 't1', amount: 200, description: 'Issue Resolved: Accident (Critical)', timestamp: now, type: 'EARNED' },
                  { id: 't2', amount: 50, description: 'Issue Resolved: Pothole', timestamp: yesterday, type: 'EARNED' },
                  { id: 't3', amount: 1000, description: 'Milestone: Community Hero', timestamp: lastWeek, type: 'EARNED' }
              ]
          };
      } else if (profile === 2) {
          // New User
          demoUser = {
              name: "Amit Naik",
              phone: "7766554433",
              address: "Vasco da Gama, South Goa",
              language: "Konkani",
              rewards: 120,
              rewardHistory: [
                  { id: 't4', amount: 50, description: 'Issue Resolved: Garbage Dump', timestamp: now, type: 'EARNED' },
                  { id: 't5', amount: 20, description: 'Signup Bonus', timestamp: yesterday, type: 'EARNED' },
                  { id: 't6', amount: 50, description: 'Issue Resolved: Street Light', timestamp: yesterday, type: 'EARNED' }
              ]
          };
      } else {
          // Average User
          demoUser = {
              name: "Joseph D'Souza",
              phone: "9988776655",
              address: "Margao, South Goa",
              language: "English",
              rewards: 450,
              rewardHistory: [
                  { id: 't7', amount: 100, description: 'Issue Resolved: Illegal Parking', timestamp: yesterday, type: 'EARNED' },
                  { id: 't8', amount: 100, description: 'Redeemed: Bus Pass', timestamp: lastWeek, type: 'SPENT' },
                  { id: 't9', amount: 200, description: 'Issue Resolved: Water Leakage', timestamp: lastWeek, type: 'EARNED' }
              ]
          };
      }
      onLogin(demoUser);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-950 relative overflow-hidden p-4">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-blue/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-purple/10 rounded-full blur-[100px]" />
      </div>

      <div className="flex flex-col md:flex-row gap-8 z-10 w-full max-w-5xl items-center md:items-start animate-slide-up">
        
        {/* Main Login Form */}
        <div className="bg-surface-900/80 backdrop-blur-xl border border-surface-800 p-8 rounded-3xl shadow-2xl w-full max-w-md">
            <div className="flex flex-col items-center mb-8">
            <div className="p-4 bg-surface-950 rounded-2xl border border-neon-blue/30 shadow-[0_0_15px_rgba(0,243,255,0.2)] mb-4">
                <Shield className="w-10 h-10 text-neon-blue" />
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">{t('welcome')}</h1>
            <p className="text-slate-400 mt-2 text-center">{t('subTitle')}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">{t('fullName')}</label>
                <div className="relative group">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-neon-blue transition-colors" />
                <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Naik"
                    className="w-full bg-surface-950 border border-surface-700 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-neon-blue/50 focus:border-neon-blue outline-none transition-all"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">{t('phoneNumber')}</label>
                <div className="relative group">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-neon-blue transition-colors" />
                <span className="absolute left-12 top-1/2 -translate-y-1/2 text-slate-400 font-medium">+91</span>
                <input
                    type="tel"
                    required
                    placeholder="98765 43210"
                    className="w-full bg-surface-950 border border-surface-700 rounded-xl py-3 pl-20 pr-4 text-white focus:ring-2 focus:ring-neon-blue/50 focus:border-neon-blue outline-none transition-all"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">{t('homeAddress')}</label>
                <div className="relative group">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-neon-blue transition-colors" />
                <input
                    type="text"
                    placeholder="e.g. Panaji, North Goa"
                    className="w-full bg-surface-950 border border-surface-700 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-neon-blue/50 focus:border-neon-blue outline-none transition-all"
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">{t('languagePref')}</label>
                <div className="relative group">
                <Languages className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-neon-blue transition-colors" />
                <select
                    className="w-full bg-surface-950 border border-surface-700 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-neon-blue/50 focus:border-neon-blue outline-none transition-all appearance-none cursor-pointer scrollbar-thin scrollbar-thumb-surface-700 scrollbar-track-surface-900"
                    value={formData.language}
                    onChange={(e) => setFormData({...formData, language: e.target.value})}
                >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Konkani">Konkani</option>
                    <option value="Marathi">Marathi</option>
                </select>
                </div>
            </div>

            <button
                type="submit"
                className="w-full bg-gradient-to-r from-neon-blue to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-surface-950 font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(0,243,255,0.3)] transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2 mt-4"
            >
                {t('accessPortal')}
                <ArrowRight className="w-5 h-5" />
            </button>
            </form>
        </div>

        {/* Demo Profiles Section */}
        <div className="w-full max-w-sm">
             <div className="bg-surface-900/50 backdrop-blur-md border border-surface-800 p-6 rounded-3xl">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-neon-purple" />
                    {t('quickProfiles')}
                </h3>
                <div className="space-y-3">
                    <button 
                        onClick={() => handleDemoLogin(1)}
                        className="w-full text-left p-4 rounded-xl bg-surface-800 hover:bg-surface-700 border border-surface-700 hover:border-neon-blue/50 transition-all group"
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <h4 className="font-bold text-white group-hover:text-neon-blue transition-colors">Riya Fernandes</h4>
                                <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                                    <MapPin className="w-3 h-3" /> Panaji, North Goa
                                </div>
                            </div>
                            <span className="text-xs font-bold bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded-full">1250 Pts</span>
                        </div>
                    </button>

                    <button 
                        onClick={() => handleDemoLogin(2)}
                        className="w-full text-left p-4 rounded-xl bg-surface-800 hover:bg-surface-700 border border-surface-700 hover:border-neon-blue/50 transition-all group"
                    >
                         <div className="flex justify-between items-start">
                            <div>
                                <h4 className="font-bold text-white group-hover:text-neon-blue transition-colors">Amit Naik</h4>
                                <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                                    <MapPin className="w-3 h-3" /> Vasco, South Goa
                                </div>
                            </div>
                            <span className="text-xs font-bold bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded-full">120 Pts</span>
                        </div>
                    </button>

                     <button 
                        onClick={() => handleDemoLogin(3)}
                        className="w-full text-left p-4 rounded-xl bg-surface-800 hover:bg-surface-700 border border-surface-700 hover:border-neon-blue/50 transition-all group"
                    >
                         <div className="flex justify-between items-start">
                            <div>
                                <h4 className="font-bold text-white group-hover:text-neon-blue transition-colors">Joseph D'Souza</h4>
                                <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                                    <MapPin className="w-3 h-3" /> Margao, South Goa
                                </div>
                            </div>
                            <span className="text-xs font-bold bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded-full">450 Pts</span>
                        </div>
                    </button>
                </div>
             </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
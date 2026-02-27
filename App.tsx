import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ReportFlow from './components/ReportFlow';
import Login from './components/Login';
import LiveReports from './components/LiveReports';
import Settings from './components/Settings';
import Toast from './components/Toast';
import { ViewState, User, ReportData, AppSettings, ReportCategory, ReportSeverity, RewardTransaction } from './types';
import { CheckCircle2, CloudOff } from 'lucide-react';
import { getTranslation } from './utils/translations';

export const App = () => {
  const [currentView, setCurrentView] = useState<ViewState>('LOGIN');
  const [user, setUser] = useState<User | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [settings, setSettings] = useState<AppSettings>({
      simulateOffline: false,
      dataSaver: false,
      notifications: true
  });
  
  // Locality State
  const [locality, setLocality] = useState("Panaji, North Goa");

  // Toast State
  const [toast, setToast] = useState<{message: string, type: 'success'|'info'|'error'|'reward'} | null>(null);

  // Data Stores
  const [pendingReports, setPendingReports] = useState<ReportData[]>([]);
  const [allReports, setAllReports] = useState<ReportData[]>([]);

  const t = (key: string) => getTranslation(user?.language, key);

  // Initial Data Load & Event Listeners
  useEffect(() => {
    // Load User from Session
    const savedSessionUser = localStorage.getItem('pragathi_user');
    if (savedSessionUser) {
      // We also check if there's a newer version of this user in the DB
      const sessionUserObj = JSON.parse(savedSessionUser);
      const db = JSON.parse(localStorage.getItem('pragathi_users_db') || '{}');
      const updatedUser = db[sessionUserObj.phone] || sessionUserObj;
      
      setUser(updatedUser);
      if (updatedUser.address) setLocality(updatedUser.address);
      setCurrentView('DASHBOARD');
    }

    // Load Pending Reports
    const savedPending = localStorage.getItem('pragathi_pending_reports');
    if (savedPending) {
        setPendingReports(JSON.parse(savedPending));
    }

    // Load Global Reports (Shared across users)
    const savedGlobalReports = localStorage.getItem('pragathi_global_reports');
    if (savedGlobalReports) {
        setAllReports(JSON.parse(savedGlobalReports));
    } else {
        setAllReports(generateMockReports());
    }

    // Network Listeners
    const handleOnline = () => !settings.simulateOffline && setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Persistence Effects
  
  // 1. User DB Persistence: Whenever user state changes (rewards, etc.), update the DB
  useEffect(() => {
      if (user) {
          const db = JSON.parse(localStorage.getItem('pragathi_users_db') || '{}');
          db[user.phone] = user; // Key by phone number
          localStorage.setItem('pragathi_users_db', JSON.stringify(db));
          localStorage.setItem('pragathi_user', JSON.stringify(user)); // Update session
      }
  }, [user]);

  // 2. Global Reports Persistence: Whenever reports change, save to global storage
  useEffect(() => {
      if (allReports.length > 0) {
          localStorage.setItem('pragathi_global_reports', JSON.stringify(allReports));
      }
  }, [allReports]);

  // Sync Logic
  useEffect(() => {
      // If we are online, not currently syncing, and have pending reports
      if (isOnline && !isSyncing && pendingReports.length > 0) {
          syncReports();
      }
  }, [isOnline, pendingReports, isSyncing]);

  // Handle Simulation Toggle
  useEffect(() => {
      if (settings.simulateOffline) {
          setIsOnline(false);
      } else {
          setIsOnline(navigator.onLine);
      }
  }, [settings.simulateOffline]);

  // Helper to calculate points based on severity (Impact)
  const calculateImpactPoints = (severity?: ReportSeverity) => {
      switch (severity) {
          case ReportSeverity.CRITICAL: return 200;
          case ReportSeverity.HIGH: return 100;
          case ReportSeverity.MEDIUM: return 50;
          case ReportSeverity.LOW: return 20;
          default: return 10;
      }
  };

  // Helper to format duration
  const formatDuration = (start: string, end: string) => {
      const diffMs = new Date(end).getTime() - new Date(start).getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const hours = Math.floor(diffMins / 60);
      const mins = diffMins % 60;
      if (hours > 0) return `${hours}h ${mins}m`;
      return `${mins} mins`;
  };

  // Simulate Report Progress and Resolution (Grants Rewards) - Automated background process
  useEffect(() => {
      const interval = setInterval(() => {
          setAllReports(currentReports => {
              const newReports = [...currentReports];
              let hasChanges = false;

              // Find synced reports that aren't yet resolved
              const activeIndices = newReports
                  .map((r, i) => (r.status === 'synced' && (r.progress || 0) < 100) ? i : -1)
                  .filter(i => i !== -1);
              
              if (activeIndices.length > 0 && Math.random() > 0.6) {
                  // Pick one active report to update
                  const randomIndex = activeIndices[Math.floor(Math.random() * activeIndices.length)];
                  const report = newReports[randomIndex];
                  const currentProgress = report.progress || 0;
                  
                  // Increment progress
                  const increment = Math.floor(Math.random() * 15) + 5; // 5-20% increase
                  const newProgress = Math.min(100, currentProgress + increment);
                  
                  // Generate update message
                  const updateMessages = [
                      "Crew deployed to site",
                      "Initial assessment complete",
                      "Safety barriers installed",
                      "Work in progress",
                      "Final inspection ongoing",
                      "Cleanup initiated"
                  ];
                  const randomMsg = updateMessages[Math.floor(Math.random() * updateMessages.length)];

                  const isCompleted = newProgress === 100;
                  const resolutionTime = new Date().toISOString();
                  const duration = isCompleted ? formatDuration(report.timestamp, resolutionTime) : undefined;
                  const earnedPoints = isCompleted ? calculateImpactPoints(report.aiAnalysis?.severity) : undefined;

                  newReports[randomIndex] = {
                      ...report,
                      progress: newProgress,
                      statusUpdates: [
                          {
                              timestamp: resolutionTime,
                              message: isCompleted ? "Issue successfully resolved." : randomMsg,
                              progress: newProgress
                          },
                          ...(report.statusUpdates || [])
                      ],
                      status: isCompleted ? 'resolved' : 'synced',
                      completionDuration: duration,
                      pointsEarned: earnedPoints
                  };

                  hasChanges = true;

                  // If completed, grant rewards
                  if (isCompleted) {
                       const db = JSON.parse(localStorage.getItem('pragathi_users_db') || '{}');
                       const reporterPhone = (Object.values(db).find((u: any) => u.name === report.user) as User | undefined)?.phone;

                       if (reporterPhone) {
                            const reporterUser = db[reporterPhone as string];
                            const newTransaction: RewardTransaction = {
                                id: crypto.randomUUID(),
                                amount: earnedPoints || 0,
                                description: `Issue Resolved: ${report.category}`,
                                timestamp: resolutionTime,
                                type: 'EARNED'
                            };
                            
                            const updatedReporter = {
                                ...reporterUser,
                                rewards: (reporterUser.rewards || 0) + (earnedPoints || 0),
                                rewardHistory: [newTransaction, ...(reporterUser.rewardHistory || [])]
                            };
                            
                            // Save back to DB
                            db[reporterPhone as string] = updatedReporter;
                            localStorage.setItem('pragathi_users_db', JSON.stringify(db));

                            // If this matches currently logged in user, update state too
                            if (user && user.phone === reporterPhone) {
                                setUser(updatedReporter);
                                setToast({
                                    message: `${t('issueResolved')} ${earnedPoints} ${t('pts')}.`,
                                    type: 'reward'
                                });
                            }
                       } else if (user && report.user === user.name) {
                          // Fallback if not found in DB but matches current user name
                          const newTransaction: RewardTransaction = {
                              id: crypto.randomUUID(),
                              amount: earnedPoints || 0,
                              description: `Issue Resolved: ${report.category}`,
                              timestamp: resolutionTime,
                              type: 'EARNED'
                          };

                          const updatedUser = { 
                              ...user, 
                              rewards: (user.rewards || 0) + (earnedPoints || 0),
                              rewardHistory: [newTransaction, ...(user.rewardHistory || [])]
                          };
                          
                          setUser(updatedUser);
                          // (useEffect will save this to DB)
                          
                          setToast({
                              message: `${t('issueResolved')} ${earnedPoints} ${t('pts')}.`,
                              type: 'reward'
                          });
                      }
                  }
              }
              return hasChanges ? newReports : currentReports;
          });
      }, 5000); 

      return () => clearInterval(interval);
  }, [user]);

  const syncReports = async () => {
      setIsSyncing(true);
      
      // Simulate API delay per report
      for (const report of pendingReports) {
          await new Promise(resolve => setTimeout(resolve, 1500));
          const syncedReport: ReportData = { 
              ...report, 
              status: 'synced',
              progress: 0,
              estimatedCompletionTime: '24 Hours',
              statusUpdates: [
                  {
                      timestamp: new Date().toISOString(),
                      message: "Report received and categorized by AI.",
                      progress: 0
                  }
              ]
          };
          setAllReports(prev => [syncedReport, ...prev]);
      }

      setPendingReports([]);
      localStorage.removeItem('pragathi_pending_reports');
      setIsSyncing(false);
  };

  const handleManualResolve = (id: string) => {
      setAllReports(currentReports => {
          const index = currentReports.findIndex(r => r.id === id);
          if (index !== -1 && currentReports[index].status === 'synced') {
              const newReports = [...currentReports];
              const report = newReports[index];
              const resolutionTime = new Date().toISOString();
              const duration = formatDuration(report.timestamp, resolutionTime);
              const earnedPoints = calculateImpactPoints(report.aiAnalysis?.severity);

              newReports[index] = { 
                  ...report, 
                  status: 'resolved',
                  progress: 100,
                  completionDuration: duration,
                  pointsEarned: earnedPoints,
                  statusUpdates: [
                      {
                          timestamp: resolutionTime,
                          message: "Manually marked as resolved by user/admin.",
                          progress: 100
                      },
                      ...(report.statusUpdates || [])
                  ]
              };
              
              // Update Rewards in DB and State
              const db = JSON.parse(localStorage.getItem('pragathi_users_db') || '{}');
              let targetUserPhone = user && user.name === report.user ? user.phone : (Object.values(db).find((u:any) => u.name === report.user) as User | undefined)?.phone;

              if (targetUserPhone) {
                  const targetUser = db[targetUserPhone as string];
                  const newTransaction: RewardTransaction = {
                      id: crypto.randomUUID(),
                      amount: earnedPoints,
                      description: `Manual Resolution: ${report.category}`,
                      timestamp: resolutionTime,
                      type: 'EARNED'
                  };
                  const updatedTargetUser = {
                      ...targetUser,
                      rewards: (targetUser.rewards || 0) + earnedPoints,
                      rewardHistory: [newTransaction, ...(targetUser.rewardHistory || [])]
                  };
                  
                  // Save DB
                  db[targetUserPhone as string] = updatedTargetUser;
                  localStorage.setItem('pragathi_users_db', JSON.stringify(db));

                  // Update State if it's us
                  if (user && user.phone === targetUserPhone) {
                       setUser(updatedTargetUser);
                       setToast({
                            message: `${t('manualResolved')} ${earnedPoints} ${t('pts')}.`,
                            type: 'reward'
                        });
                  }
              } else {
                 setToast({
                    message: t('reportMarked'),
                    type: 'success'
                });
              }

              return newReports;
          }
          return currentReports;
      });
  };

  const handleRedeemPoints = (cost: number, itemName: string) => {
      if (user && user.rewards >= cost) {
          const newTransaction: RewardTransaction = {
              id: crypto.randomUUID(),
              amount: cost,
              description: `Redeemed: ${itemName}`,
              timestamp: new Date().toISOString(),
              type: 'SPENT'
          };
          
          const updatedUser = {
              ...user,
              rewards: user.rewards - cost,
              rewardHistory: [newTransaction, ...(user.rewardHistory || [])]
          };

          setUser(updatedUser);
          // Persistence handled by useEffect
          
          setToast({
              message: `${t('redeemSuccess')} ${itemName}!`,
              type: 'success'
          });
      }
  };

  const handleLogin = (newUser: User) => {
    // Check global user DB
    const db = JSON.parse(localStorage.getItem('pragathi_users_db') || '{}');
    const existingUser = db[newUser.phone];

    let finalUser = newUser;
    if (existingUser) {
        // Log in as existing user, keeping their history but allowing language update
        finalUser = {
            ...existingUser,
            language: newUser.language
        };
    } else {
        // Register new user - Ensure 0 rewards explicitly for manual logins
        finalUser = {
             ...newUser,
             rewards: 0,
             rewardHistory: []
        };
        db[newUser.phone] = finalUser;
        localStorage.setItem('pragathi_users_db', JSON.stringify(db));
    }

    setUser(finalUser);
    localStorage.setItem('pragathi_user', JSON.stringify(finalUser));
    
    if (finalUser.address) {
        setLocality(finalUser.address);
    }
    setCurrentView('DASHBOARD');
  };

  const handleLogout = () => {
    localStorage.removeItem('pragathi_user');
    setUser(null);
    setCurrentView('LOGIN');
  };

  const handleNavigate = (view: ViewState) => {
    setCurrentView(view);
    window.scrollTo(0, 0);
  };

  const handleReportSuccess = (report: ReportData) => {
      if (report.status === 'pending') {
          const newPending = [...pendingReports, report];
          setPendingReports(newPending);
          localStorage.setItem('pragathi_pending_reports', JSON.stringify(newPending));
          // Add to local feed as pending
          setAllReports(prev => [report, ...prev]);
      } else {
           // Add initial progress info for online reports
           const onlineReport: ReportData = {
               ...report,
               progress: 0,
               estimatedCompletionTime: '24 Hours',
               statusUpdates: [
                  {
                      timestamp: new Date().toISOString(),
                      message: "Report received and categorized by AI.",
                      progress: 0
                  }
               ]
           };
          // Directly add to feed and persist
          setAllReports(prev => [onlineReport, ...prev]);
      }
      handleNavigate('SUCCESS');
  };

  const handleToggleSetting = (key: keyof AppSettings) => {
      setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleUpdateLanguage = (lang: string) => {
      if (user) {
          const updatedUser = { ...user, language: lang };
          setUser(updatedUser);
          
          // Persistence to DB immediately to ensure setting sticks
          const db = JSON.parse(localStorage.getItem('pragathi_users_db') || '{}');
          db[user.phone] = updatedUser;
          localStorage.setItem('pragathi_users_db', JSON.stringify(db));
          localStorage.setItem('pragathi_user', JSON.stringify(updatedUser));
      }
  };

  if (currentView === 'LOGIN') {
    return <Login onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (currentView) {
      case 'DASHBOARD':
        return (
            <Dashboard 
                onNavigate={handleNavigate} 
                language={user?.language} 
                localityName={locality}
                setLocality={setLocality}
                reports={allReports} 
            />
        );
      case 'LIVE_REPORTS':
        return <LiveReports reports={allReports} onNavigate={handleNavigate} isOnline={isOnline} language={user?.language} onResolve={handleManualResolve} />;
      case 'SETTINGS':
        return (
            <Settings 
                settings={settings} 
                onToggleSetting={handleToggleSetting} 
                user={user} 
                onBack={() => handleNavigate('DASHBOARD')}
                onUpdateLanguage={handleUpdateLanguage}
                onRedeemPoints={handleRedeemPoints}
                onLogout={handleLogout}
            />
        );
      case 'REPORT_SELECT':
      case 'REPORT_FORM':
        return (
          <ReportFlow 
            onBack={() => handleNavigate('DASHBOARD')} 
            onSuccess={handleReportSuccess}
            user={user!}
            isOnline={isOnline}
          />
        );
      case 'SUCCESS':
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-fade-in">
                {!isOnline ? (
                    <div className="w-24 h-24 bg-orange-500/10 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(249,115,22,0.2)]">
                        <CloudOff className="w-12 h-12 text-orange-500" />
                    </div>
                ) : (
                    <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
                        <CheckCircle2 className="w-12 h-12 text-green-500" />
                    </div>
                )}
                
                <h2 className="text-3xl font-bold text-white mb-2">
                    {isOnline ? 'Report Submitted Successfully' : 'Saved to Offline Queue'}
                </h2>
                
                <p className="text-slate-400 max-w-md mb-8">
                    {isOnline 
                        ? `Thank you, ${user?.name.split(' ')[0]}. Your report has been logged. You will earn points when authorities resolve the issue based on its impact.`
                        : `You are currently offline. This report has been saved securely and will upload automatically when connection is restored.`
                    }
                </p>
                <div className="flex gap-4">
                     <button 
                        onClick={() => handleNavigate('DASHBOARD')}
                        className="px-6 py-3 bg-surface-800 hover:bg-surface-700 text-white rounded-xl font-semibold transition-colors"
                    >
                        {t('backToDashboard')}
                    </button>
                    <button 
                        onClick={() => handleNavigate('REPORT_SELECT')}
                        className={`px-6 py-3 rounded-xl font-bold transition-colors shadow-lg ${isOnline ? 'bg-neon-blue text-surface-950 hover:bg-cyan-300 shadow-neon-blue/20' : 'bg-surface-800 text-white border border-surface-700'}`}
                    >
                        {t('startNewReport')}
                    </button>
                </div>
            </div>
        );
      default:
        return (
            <Dashboard 
                onNavigate={handleNavigate} 
                language={user?.language} 
                localityName={locality}
                setLocality={setLocality}
                reports={allReports}
            />
        );
    }
  };

  return (
    <>
        <Layout 
        currentView={currentView} 
        onNavigate={handleNavigate} 
        user={user}
        onLogout={handleLogout}
        isOnline={isOnline}
        isSyncing={isSyncing}
        pendingCount={pendingReports.length}
        >
        {renderContent()}
        </Layout>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
};

// Mock Data Generator
const generateMockReports = (): ReportData[] => {
    return [
        {
            id: 'mock-1',
            category: ReportCategory.ACCIDENT,
            description: 'Two-wheeler collision near Panjim Bus Stand. Traffic moving slowly.',
            timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
            status: 'synced',
            location: { lat: 15.4909, lng: 73.8278, address: 'Panjim Bus Stand' },
            image: null,
            progress: 35,
            estimatedCompletionTime: '2 hours',
            statusUpdates: [
                { timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), message: "Ambulance arrived on scene.", progress: 35 },
                { timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(), message: "Police unit dispatched.", progress: 20 },
                { timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), message: "Report categorized as High Severity.", progress: 0 },
            ],
            aiAnalysis: {
                severity: ReportSeverity.HIGH,
                summary: 'Traffic accident detected.',
                recommendedAction: 'Dispatch Traffic Police',
                estimatedResponseTime: '5 mins',
                tags: ['accident', 'traffic'],
                isAuthentic: true,
                authenticityReason: "System verified"
            },
            user: "Amit Naik"
        },
        {
            id: 'mock-2',
            category: ReportCategory.POTHOLE,
            description: 'Large pothole on Miramar circle road caused by heavy rain.',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
            status: 'resolved', 
            location: { lat: 15.4756, lng: 73.8156, address: 'Miramar Circle' },
            image: null,
            progress: 100,
            pointsEarned: 50,
            completionDuration: '1h 30m',
            estimatedCompletionTime: 'Completed',
            statusUpdates: [
                { timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), message: "Issue resolved. Road patch applied.", progress: 100 },
                { timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(), message: "Maintenance crew started work.", progress: 50 },
            ],
            aiAnalysis: {
                severity: ReportSeverity.MEDIUM,
                summary: 'Road damage reported.',
                recommendedAction: 'Schedule maintenance',
                estimatedResponseTime: '24 hrs',
                tags: ['pothole', 'infrastructure'],
                isAuthentic: true,
                authenticityReason: "System verified"
            },
            user: "Riya Fernandes"
        },
        {
            id: 'mock-3',
            category: ReportCategory.MEDICAL,
            description: 'Tourist feeling dizzy and dehydrated near the beach shack.',
            timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
            status: 'synced',
            location: { lat: 15.4800, lng: 73.8000, address: 'Miramar Beach' },
            image: null,
            progress: 80,
            estimatedCompletionTime: '15 mins',
            statusUpdates: [
                { timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), message: "Patient stabilized, awaiting transport.", progress: 80 },
                { timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(), message: "Paramedics on site.", progress: 40 },
            ],
            aiAnalysis: {
                severity: ReportSeverity.HIGH,
                summary: 'Medical emergency.',
                recommendedAction: 'Dispatch Ambulance',
                estimatedResponseTime: '8 mins',
                tags: ['medical', 'heatstroke'],
                isAuthentic: true,
                authenticityReason: "System verified"
            },
            user: "Joseph D'Souza"
        }
    ];
};
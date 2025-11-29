import React, { useState, useEffect } from 'react';
import { Home, Shield, AlertTriangle, Brain, MessageSquare, AlertCircle, X, LogOut, Building2, HardDrive } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Management from './components/Management';
import RiskAssessment from './components/RiskAssessment';
import AIPrediction from './components/AIPrediction';
import Chat from './components/Chat';
import Auth from './components/Auth';
import { Extinguisher } from './types';

const App: React.FC = () => {
  const [session, setSession] = useState<{name: string, license: string} | null>(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [extinguishers, setExtinguishers] = useState<Extinguisher[]>([]);
  const [error, setError] = useState('');
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  // Default initial data for new companies
  const defaultData: Extinguisher[] = [
    { id: 1, code: 'FE-001', location: 'ورودی اصلی', type: 'powder', capacity: '6', lastRechargeDate: '1403/06/20', nextRechargeDate: '1404/06/20', needsHydroTest: true, lastHydroTestDate: '1398/01/10', nextHydroTestDate: '1408/01/10', status: 'active', notes: '' },
    { id: 2, code: 'FE-002', location: 'انبار مواد', type: 'co2', capacity: '5', lastRechargeDate: '1400/08/10', nextRechargeDate: '1405/08/10', needsHydroTest: true, lastHydroTestDate: '1399/06/15', nextHydroTestDate: '1409/06/15', status: 'needs_recharge', notes: '' },
    { id: 3, code: 'FE-003', location: 'راهرو طبقه اول', type: 'powder', capacity: '6', lastRechargeDate: '1403/05/15', nextRechargeDate: '1404/05/15', needsHydroTest: false, lastHydroTestDate: '', nextHydroTestDate: '', status: 'active', notes: '' }
  ];

  // 1. Check for active session on boot
  useEffect(() => {
    const savedSession = localStorage.getItem('fsm_session');
    if (savedSession) {
      setSession(JSON.parse(savedSession));
    }
  }, []);

  // 2. Load Data based on License Key (Simulating Tenant Database)
  useEffect(() => {
    if (!session?.license) return;

    const storageKey = `fsm_data_${session.license}`;
    
    // Function to load data
    const loadData = () => {
      const savedData = localStorage.getItem(storageKey);
      if (savedData) {
        try {
          setExtinguishers(JSON.parse(savedData));
        } catch (e) {
          console.error("Failed to parse data", e);
          setExtinguishers(defaultData);
        }
      } else {
        // First time for this company? Load defaults
        setExtinguishers(defaultData);
        localStorage.setItem(storageKey, JSON.stringify(defaultData));
      }
      setIsDataLoaded(true);
    };

    loadData();

    // 3. Sync across tabs/windows (Simulating network sync for local desktop environment)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === storageKey && e.newValue) {
        console.log("Data synced from another window");
        setExtinguishers(JSON.parse(e.newValue));
        setSyncStatus('داده‌ها همگام‌سازی شدند');
        setTimeout(() => setSyncStatus(null), 3000);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);

  }, [session]);

  // 4. Save Data whenever it changes
  useEffect(() => {
    // Check isDataLoaded to prevent overwriting storage with empty array during initial render
    if (!session?.license || !isDataLoaded) return;
    
    const storageKey = `fsm_data_${session.license}`;
    localStorage.setItem(storageKey, JSON.stringify(extinguishers));
  }, [extinguishers, session, isDataLoaded]);

  const handleLogin = (name: string, license: string) => {
    const newSession = { name, license };
    setSession(newSession);
    localStorage.setItem('fsm_session', JSON.stringify(newSession));
  };

  const handleLogout = () => {
    if (window.confirm('آیا از حساب شرکت خارج می‌شوید؟')) {
      setSession(null);
      setExtinguishers([]);
      setIsDataLoaded(false);
      localStorage.removeItem('fsm_session');
    }
  };

  if (!session) {
    return <Auth onLogin={handleLogin} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard extinguishers={extinguishers} />;
      case 'management':
        return <Management extinguishers={extinguishers} setExtinguishers={setExtinguishers} setError={setError} />;
      case 'risk':
        return <RiskAssessment setError={setError} />;
      case 'ai':
        return <AIPrediction />;
      case 'chat':
        return <Chat />;
      default:
        return <Dashboard extinguishers={extinguishers} />;
    }
  };

  const navButtonClass = (page: string) => 
    `px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors ${
      currentPage === page 
        ? 'bg-white text-red-600 shadow-sm font-bold' 
        : 'bg-red-700/50 hover:bg-red-700 text-white'
    }`;

  return (
    <div className="min-h-screen bg-gray-50 text-right font-sans" dir="rtl">
      {/* Header / Navigation */}
      <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white p-4 shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
            <div>
              <h1 className="text-2xl font-bold drop-shadow-sm flex items-center gap-2">
                <Shield className="w-8 h-8" />
                سیستم جامع مدیریت ایمنی حریق
              </h1>
              <div className="flex items-center gap-4 text-red-100 text-sm mt-1">
                <div className="flex items-center gap-1">
                  <Building2 className="w-4 h-4" />
                  <span>سازمان: {session.name}</span>
                </div>
                <div className="flex items-center gap-1 bg-black/10 px-2 py-0.5 rounded-full">
                  <HardDrive className="w-3 h-3" />
                  <span className="font-mono text-xs opacity-90">License: {session.license.substring(0, 4)}***</span>
                </div>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="px-3 py-1.5 bg-red-800/50 hover:bg-red-800 rounded-lg text-xs flex items-center gap-2 transition-colors border border-red-400/30"
            >
              <LogOut className="w-3 h-3" />
              خروج از حساب
            </button>
          </div>

          <div className="flex gap-2 flex-wrap overflow-x-auto pb-2 sm:pb-0 scrollbar-hide">
            <button onClick={() => setCurrentPage('dashboard')} className={navButtonClass('dashboard')}>
              <Home className="w-4 h-4" />داشبورد
            </button>
            <button onClick={() => setCurrentPage('management')} className={navButtonClass('management')}>
              <Shield className="w-4 h-4" />مدیریت کپسول‌ها
            </button>
            <button onClick={() => setCurrentPage('risk')} className={navButtonClass('risk')}>
              <AlertTriangle className="w-4 h-4" />ارزیابی ریسک
            </button>
            <button onClick={() => setCurrentPage('ai')} className={navButtonClass('ai')}>
              <Brain className="w-4 h-4" />پیش‌بینی هوشمند
            </button>
            <button onClick={() => setCurrentPage('chat')} className={navButtonClass('chat')}>
              <MessageSquare className="w-4 h-4" />چت با AI
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {/* Sync Notification */}
        {syncStatus && (
           <div className="fixed bottom-4 left-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 z-50 animate-bounce">
             <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
             {syncStatus}
           </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3 animate-pulse">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
            <div className="text-red-800 text-sm flex-1">{error}</div>
            <button onClick={() => setError('')} className="text-red-500 hover:text-red-700">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        
        {renderPage()}
      </main>
    </div>
  );
};

export default App;
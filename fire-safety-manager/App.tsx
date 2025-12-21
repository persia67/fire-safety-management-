
import React, { useState, useEffect, useRef } from 'react';
import { Home, Shield, AlertTriangle, Brain, MessageSquare, AlertCircle, X, LogOut, Building2, Cloud, CloudOff, RefreshCw, Info } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Management from './components/Management';
import RiskAssessment from './components/RiskAssessment';
import AIPrediction from './components/AIPrediction';
import Chat from './components/Chat';
import Auth from './components/Auth';
import { Extinguisher } from './types';
import { toPersianNumbers } from './utils';

const APP_VERSION = "3.3.0";

const App: React.FC = () => {
  const [session, setSession] = useState<{name: string, license: string} | null>(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [extinguishers, setExtinguishers] = useState<Extinguisher[]>([]);
  const [error, setError] = useState('');
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<'connected' | 'offline' | 'error'>('connected');
  
  const isRemoteUpdate = useRef(false);

  useEffect(() => {
    const savedSession = localStorage.getItem('fsm_session');
    if (savedSession) {
      setSession(JSON.parse(savedSession));
    }
  }, []);

  useEffect(() => {
    if (!session?.license) return;

    const storageKey = `fsm_data_${session.license}`;
    const savedData = localStorage.getItem(storageKey);
    if (savedData && !isDataLoaded) {
      setExtinguishers(JSON.parse(savedData));
      setIsDataLoaded(true);
    }

    const syncWithCloud = async () => {
      if (isSyncing) return;
      setIsSyncing(true);
      try {
        const remoteData = localStorage.getItem(storageKey);
        if (remoteData) {
          const parsedRemote = JSON.parse(remoteData);
          if (JSON.stringify(parsedRemote) !== JSON.stringify(extinguishers)) {
            isRemoteUpdate.current = true;
            setExtinguishers(parsedRemote);
          }
        }
        setCloudStatus('connected');
      } catch (err) {
        setCloudStatus('offline');
      } finally {
        setIsSyncing(false);
      }
    };

    const syncInterval = setInterval(syncWithCloud, 10000);
    return () => clearInterval(syncInterval);
  }, [session, extinguishers, isDataLoaded, isSyncing]);

  useEffect(() => {
    if (!session?.license || !isDataLoaded) return;
    if (isRemoteUpdate.current) {
        isRemoteUpdate.current = false;
        return;
    }
    const storageKey = `fsm_data_${session.license}`;
    localStorage.setItem(storageKey, JSON.stringify(extinguishers));
  }, [extinguishers, session, isDataLoaded]);

  const handleLogin = (name: string, license: string) => {
    const newSession = { name, license };
    setSession(newSession);
    localStorage.setItem('fsm_session', JSON.stringify(newSession));
  };

  const handleLogout = () => {
    if (window.confirm('آیا از حساب سازمان خارج می‌شوید؟')) {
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
      case 'dashboard': return <Dashboard extinguishers={extinguishers} />;
      case 'management': return <Management extinguishers={extinguishers} setExtinguishers={setExtinguishers} setError={setError} />;
      case 'risk': return <RiskAssessment setError={setError} />;
      case 'ai': return <AIPrediction />;
      case 'chat': return <Chat />;
      default: return <Dashboard extinguishers={extinguishers} />;
    }
  };

  const navButtonClass = (page: string) => 
    `px-5 py-2.5 rounded-2xl flex items-center gap-2.5 text-sm font-black transition-all active:scale-95 ${
      currentPage === page 
        ? 'bg-white text-red-600 shadow-xl border border-red-50' 
        : 'bg-red-800/20 hover:bg-red-800/40 text-white'
    }`;

  return (
    <div className="min-h-screen bg-gray-50 text-right font-sans pb-28 md:pb-8 flex flex-col" dir="rtl">
      <header className="bg-gradient-to-r from-red-600 to-red-700 text-white p-5 shadow-2xl sticky top-0 z-40 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl md:text-3xl font-black flex items-center gap-3 tracking-tighter">
                <Shield className="w-8 h-8 md:w-10 h-10 text-white drop-shadow-md" />
                مدیریت ایمنی حریق
              </h1>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[10px] md:text-xs bg-black/30 backdrop-blur-md px-4 py-1.5 rounded-full flex items-center gap-2 font-black border border-white/10">
                  {cloudStatus === 'connected' ? <Cloud className="w-4 h-4 text-green-300" /> : <CloudOff className="w-4 h-4 text-red-300" />}
                  {session.name}
                </span>
                {isSyncing && <RefreshCw className="w-4 h-4 animate-spin text-white/70" />}
              </div>
            </div>
            <button onClick={handleLogout} className="p-3 bg-red-800/40 border border-white/10 rounded-2xl hover:bg-red-900 transition-all shadow-lg active:scale-90 group">
              <LogOut className="w-6 h-6 text-white group-hover:rotate-12 transition-transform" />
            </button>
          </div>

          <nav className="hidden md:flex gap-4">
            <button onClick={() => setCurrentPage('dashboard')} className={navButtonClass('dashboard')}><Home className="w-5 h-5" />داشبورد</button>
            <button onClick={() => setCurrentPage('management')} className={navButtonClass('management')}><Shield className="w-5 h-5" />مدیریت کپسول‌ها</button>
            <button onClick={() => setCurrentPage('risk')} className={navButtonClass('risk')}><AlertTriangle className="w-5 h-5" />ارزیابی ریسک</button>
            <button onClick={() => setCurrentPage('ai')} className={navButtonClass('ai')}><Brain className="w-5 h-5" />پیش‌بینی هوشمند</button>
            <button onClick={() => setCurrentPage('chat')} className={navButtonClass('chat')}><MessageSquare className="w-5 h-5" />دستیار هوشمند</button>
          </nav>
        </div>
      </header>

      <div className="md:hidden fixed bottom-6 left-6 right-6 bg-white/95 backdrop-blur-xl border border-gray-100 flex justify-around p-4 z-50 shadow-2xl rounded-[2.5rem] ring-1 ring-black/5">
        {[
          { id: 'dashboard', icon: Home, label: 'داشبورد' },
          { id: 'management', icon: Shield, label: 'مدیریت' },
          { id: 'risk', icon: AlertTriangle, label: 'ارزیابی' },
          { id: 'ai', icon: Brain, label: 'AI' },
          { id: 'chat', icon: MessageSquare, label: 'چت' }
        ].map((item) => (
          <button key={item.id} onClick={() => setCurrentPage(item.id)} className={`flex flex-col items-center p-2 transition-all ${currentPage === item.id ? 'text-red-600 scale-110' : 'text-gray-400'}`}>
            <item.icon className={`w-7 h-7 ${currentPage === item.id ? 'stroke-[2.5]' : 'stroke-[2]'}`} />
            <span className="text-[10px] mt-1 font-black">{item.label}</span>
          </button>
        ))}
      </div>

      <main className="max-w-7xl mx-auto w-full p-4 md:p-10 flex-1">
        {error && (
          <div className="bg-red-50 border-2 border-red-100 rounded-3xl p-5 mb-8 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
              <div className="bg-red-500 p-2.5 rounded-2xl shadow-lg shadow-red-200">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
              <span className="text-red-900 text-sm font-black">{error}</span>
            </div>
            <button onClick={() => setError('')} className="p-2 hover:bg-red-100 rounded-2xl transition-colors"><X className="w-5 h-5 text-red-400" /></button>
          </div>
        )}
        {renderPage()}
      </main>

      <footer className="mt-auto py-8 text-center border-t border-gray-100 bg-white/50 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-2 text-gray-500">
            <Info size={16} className="text-red-500" />
            <span className="text-xs font-black uppercase tracking-widest">سیستم مدیریت هوشمند ایمنی حریق</span>
          </div>
          <div className="text-[11px] font-black text-gray-400 flex items-center gap-3">
            <span className="bg-gray-100 px-3 py-1 rounded-full border border-gray-200">نسخه {toPersianNumbers(APP_VERSION)}</span>
            <span className="w-1.5 h-1.5 bg-red-200 rounded-full"></span>
            <span>شرکت ایمن گستر هوشمند</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;

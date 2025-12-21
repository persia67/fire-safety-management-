
import React, { useState } from 'react';
import { Building2, Key, LogIn, ShieldCheck, Monitor } from 'lucide-react';
import { toPersianNumbers } from '../utils';

interface AuthProps {
  onLogin: (companyName: string, licenseKey: string) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [companyName, setCompanyName] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [error, setError] = useState('');
  const APP_VERSION = "3.3.0";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !licenseKey.trim()) {
      setError('لطفا نام شرکت و کد لایسنس را وارد کنید');
      return;
    }
    
    if (licenseKey.length < 5) {
        setError('کد لایسنس باید حداقل ۵ کاراکتر باشد');
        return;
    }

    onLogin(companyName, licenseKey);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 select-none" dir="rtl">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200">
        <div className="bg-gradient-to-br from-red-600 to-red-800 p-10 text-center text-white relative">
          <div className="absolute top-4 left-4 opacity-20">
            <Monitor size={24} />
          </div>
          <ShieldCheck className="w-20 h-20 mx-auto mb-4 drop-shadow-lg" />
          <h1 className="text-2xl font-black mb-2 tracking-tight">مدیریت ایمنی حریق</h1>
          <p className="text-red-100 text-xs font-bold opacity-80 uppercase tracking-widest">Enterprise Edition</p>
        </div>
        
        <div className="p-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="text-center mb-10">
              <h2 className="text-xl font-black text-gray-800">ورود به پنل متمرکز</h2>
              <p className="text-gray-400 text-xs mt-2 leading-relaxed">برای همگام‌سازی آنی اطلاعات با سایر نسخه‌ها، لایسنس سازمان را وارد کنید.</p>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs text-center border border-red-100 font-bold animate-pulse">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-gray-400 mb-2 mr-1 uppercase">نام شرکت / سازمان</label>
                <div className="relative group">
                  <Building2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-red-500 transition-colors" />
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full pr-11 pl-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all font-bold text-sm"
                    placeholder="نام واحد صنعتی یا اداری"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 mb-2 mr-1 uppercase">کد لایسنس (Serial Key)</label>
                <div className="relative group">
                  <Key className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-red-500 transition-colors" />
                  <input
                    type="password"
                    value={licenseKey}
                    onChange={(e) => setLicenseKey(e.target.value)}
                    className="w-full pr-11 pl-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all font-bold text-sm"
                    placeholder="کد لایسنس اختصاصی"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-red-600 text-white py-4 rounded-2xl hover:bg-red-700 font-black shadow-xl shadow-red-200 transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <LogIn className="w-5 h-5" />
              ورود به محیط ایمن
            </button>
          </form>
        </div>
        <div className="bg-gray-50 p-5 text-center border-t flex flex-col items-center gap-1">
          <div className="text-[10px] font-black text-gray-300 uppercase tracking-tighter">Fire Safety Management System</div>
          <div className="text-[10px] font-bold text-gray-400">
            نسخه {toPersianNumbers(APP_VERSION)} - دسکتاپ (Windows x64)
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;

import React, { useState } from 'react';
import { Building2, Key, LogIn, ShieldCheck } from 'lucide-react';

interface AuthProps {
  onLogin: (companyName: string, licenseKey: string) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [companyName, setCompanyName] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !licenseKey.trim()) {
      setError('لطفا نام شرکت و کد لایسنس را وارد کنید');
      return;
    }
    
    // In a real app, you would validate the license key against a server here
    if (licenseKey.length < 5) {
        setError('کد لایسنس باید حداقل ۵ کاراکتر باشد');
        return;
    }

    onLogin(companyName, licenseKey);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-red-600 to-orange-600 p-8 text-center text-white">
          <ShieldCheck className="w-16 h-16 mx-auto mb-4 opacity-90" />
          <h1 className="text-2xl font-bold mb-2">مدیریت ایمنی حریق</h1>
          <p className="text-red-100 text-sm">سیستم جامع مدیریت و نگهداری تجهیزات</p>
        </div>
        
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-xl font-bold text-gray-800">ورود به پنل سازمانی</h2>
              <p className="text-gray-500 text-sm mt-2">برای دسترسی به اطلاعات مشترک، مشخصات شرکت را وارد کنید</p>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center border border-red-100">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">نام شرکت / سازمان</label>
              <div className="relative">
                <Building2 className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full pr-10 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
                  placeholder="مثال: شرکت پتروشیمی الف"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">کد لایسنس اشتراکی</label>
              <div className="relative">
                <Key className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={licenseKey}
                  onChange={(e) => setLicenseKey(e.target.value)}
                  className="w-full pr-10 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
                  placeholder="کد محرمانه شرکت..."
                />
              </div>
              <p className="text-xs text-gray-400 mt-2">
                * تمام سیستم‌هایی که از این کد استفاده کنند، اطلاعات یکسانی را مشاهده خواهند کرد.
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 font-bold shadow-lg shadow-red-200 transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-5 h-5" />
              ورود به سیستم
            </button>
          </form>
        </div>
        <div className="bg-gray-50 p-4 text-center text-xs text-gray-500 border-t">
          نسخه ۳.۲.۰ - دسکتاپ
        </div>
      </div>
    </div>
  );
};

export default Auth;
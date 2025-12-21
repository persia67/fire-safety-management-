
import React from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ShieldAlert, AlertCircle, Droplets, Zap, CalendarDays } from 'lucide-react';
import { Extinguisher } from '../types';
import { toPersianNumbers } from '../utils';

interface DashboardProps {
  extinguishers: Extinguisher[];
}

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#6b7280'];

const Dashboard: React.FC<DashboardProps> = ({ extinguishers }) => {
  const typeChartData = [
    { name: 'پودری', value: extinguishers.filter(e => e.type === 'powder').length },
    { name: 'CO₂', value: extinguishers.filter(e => e.type === 'co2').length },
    { name: 'فوم', value: extinguishers.filter(e => e.type === 'foam').length },
    { name: 'آبی', value: extinguishers.filter(e => e.type === 'water').length }
  ].filter(d => d.value > 0);

  const statusChartData = [
    { name: 'فعال', value: extinguishers.filter(e => e.status === 'active').length },
    { name: 'نیاز به شارژ', value: extinguishers.filter(e => e.status === 'needs_recharge').length },
    { name: 'منقضی', value: extinguishers.filter(e => e.status === 'expired').length }
  ];

  const immediateAttentionCount = extinguishers.filter(e => e.status === 'needs_recharge' || e.status === 'expired').length;
  const hydroTestCount = extinguishers.filter(e => e.needsHydroTest).length;

  // In a raw app, monthly history will build up over time from actual inspections
  const monthlyData: any[] = [];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-6 rounded-2xl shadow-xl text-white relative overflow-hidden group">
          <ShieldAlert className="absolute -right-4 -bottom-4 w-24 h-24 opacity-10 group-hover:scale-110 transition-transform" />
          <div className="text-3xl font-black">{toPersianNumbers(extinguishers.length)}</div>
          <div className="text-blue-100 mt-1 font-bold">کل کپسول‌ها</div>
        </div>
        
        <div className="bg-gradient-to-br from-green-600 to-green-700 p-6 rounded-2xl shadow-xl text-white relative overflow-hidden group">
          <Zap className="absolute -right-4 -bottom-4 w-24 h-24 opacity-10 group-hover:scale-110 transition-transform" />
          <div className="text-3xl font-black">{toPersianNumbers(extinguishers.filter(e => e.status === 'active').length)}</div>
          <div className="text-green-100 mt-1 font-bold">وضعیت فعال</div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-red-600 p-6 rounded-2xl shadow-xl text-white relative overflow-hidden group ring-4 ring-red-500/20">
          <AlertCircle className="absolute -right-4 -bottom-4 w-24 h-24 opacity-10 group-hover:scale-110 transition-transform" />
          <div className="text-3xl font-black">{toPersianNumbers(immediateAttentionCount)}</div>
          <div className="text-red-50 mt-1 font-bold">نیازمند رسیدگی فوری</div>
          <div className="text-[10px] mt-2 bg-white/20 px-2 py-0.5 rounded-full inline-block">شارژ مجدد / انقضا</div>
        </div>

        <div className="bg-gradient-to-br from-purple-600 to-indigo-700 p-6 rounded-2xl shadow-xl text-white relative overflow-hidden group">
          <CalendarDays className="absolute -right-4 -bottom-4 w-24 h-24 opacity-10 group-hover:scale-110 transition-transform" />
          <div className="text-3xl font-black">{toPersianNumbers(hydroTestCount)}</div>
          <div className="text-purple-100 mt-1 font-bold">نیاز به تست هیدرو</div>
          <div className="text-[10px] mt-2 bg-white/20 px-2 py-0.5 rounded-full inline-block">تست‌های دوره‌ای ۵ ساله</div>
        </div>
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-black mb-6 flex items-center gap-2">
            <div className="w-1.5 h-6 bg-blue-500 rounded-full" />
            توزیع انواع کپسول
          </h3>
          {typeChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie 
                  data={typeChartData} 
                  cx="50%" 
                  cy="50%" 
                  innerRadius={60}
                  outerRadius={100} 
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${toPersianNumbers(value)}`}
                >
                  {typeChartData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-50 rounded-2xl text-sm italic">
              داده‌ای برای نمایش وجود ندارد
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-black mb-6 flex items-center gap-2">
            <div className="w-1.5 h-6 bg-red-500 rounded-full" />
            وضعیت کپسول‌ها
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusChartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} hide />
              <Tooltip cursor={{fill: '#f8fafc'}} />
              <Bar dataKey="value" fill="#3b82f6" radius={[6, 6, 0, 0]} label={{ position: 'top', formatter: (val) => toPersianNumbers(val as number), style: { fontWeight: 'bold' } }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
        <h3 className="text-lg font-black mb-6 flex items-center gap-2">
          <div className="w-1.5 h-6 bg-green-500 rounded-full" />
          گزارش بازرسی و نگهداری ماهانه
        </h3>
        {monthlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="inspections" stroke="#3b82f6" name="بازرسی" strokeWidth={3} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="maintenance" stroke="#10b981" name="تعمیر و نگهداری" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[200px] flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-50 rounded-2xl text-sm italic">
            پس از ثبت اولین بازرسی، نمودار روند زمانی فعال خواهد شد
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

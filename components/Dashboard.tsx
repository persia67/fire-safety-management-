import React from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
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
  ];

  const statusChartData = [
    { name: 'فعال', value: extinguishers.filter(e => e.status === 'active').length },
    { name: 'نیاز به شارژ', value: extinguishers.filter(e => e.status === 'needs_recharge').length },
    { name: 'منقضی', value: extinguishers.filter(e => e.status === 'expired').length }
  ];

  const monthlyData = [
    { month: 'فروردین', inspections: 12, maintenance: 3 },
    { month: 'اردیبهشت', inspections: 15, maintenance: 5 },
    { month: 'خرداد', inspections: 10, maintenance: 2 },
    { month: 'تیر', inspections: 14, maintenance: 4 },
    { month: 'مرداد', inspections: 11, maintenance: 3 },
    { month: 'شهریور', inspections: 13, maintenance: 6 }
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-lg shadow-lg text-white">
          <div className="text-3xl font-bold">{toPersianNumbers(extinguishers.length)}</div>
          <div className="text-blue-100 mt-1">کل کپسول‌ها</div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-lg shadow-lg text-white">
          <div className="text-3xl font-bold">{toPersianNumbers(extinguishers.filter(e => e.status === 'active').length)}</div>
          <div className="text-green-100 mt-1">فعال</div>
        </div>
        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 p-6 rounded-lg shadow-lg text-white">
          <div className="text-3xl font-bold">{toPersianNumbers(extinguishers.filter(e => e.status === 'needs_recharge').length)}</div>
          <div className="text-yellow-100 mt-1">نیاز به شارژ</div>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-lg shadow-lg text-white">
          <div className="text-3xl font-bold">{toPersianNumbers(extinguishers.filter(e => e.needsHydroTest).length)}</div>
          <div className="text-purple-100 mt-1">نیاز به تست هیدرو</div>
        </div>
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-bold mb-4">توزیع انواع کپسول</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={typeChartData} cx="50%" cy="50%" labelLine={false} label={(entry) => entry.name + ': ' + toPersianNumbers(entry.value)} outerRadius={80} fill="#8884d8" dataKey="value">
                {typeChartData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-bold mb-4">وضعیت کپسول‌ها</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-bold mb-4">گزارش بازرسی و نگهداری ماهانه</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="inspections" stroke="#3b82f6" name="بازرسی" strokeWidth={2} />
            <Line type="monotone" dataKey="maintenance" stroke="#10b981" name="تعمیر و نگهداری" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;

export const toPersianNumbers = (str: string | number): string => {
  if (!str && str !== 0) return '';
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const englishDigits = '0123456789';
  return str.toString().replace(/[0-9]/g, w => persianDigits[englishDigits.indexOf(w)]);
};

export const isValidPersianDate = (dateStr: string): boolean => /^\d{4}\/\d{1,2}\/\d{1,2}$/.test(dateStr);

export const getRechargeInterval = (type: string): number => {
  const intervals: Record<string, number> = { powder: 12, co2: 60, foam: 12, water: 12 };
  return intervals[type] || 12;
};

export const getHydroTestInterval = (type: string): number => {
  const intervals: Record<string, number> = { powder: 120, co2: 60, foam: 60, water: 60 };
  return intervals[type] || 120;
};

export const calculateNextDate = (lastDate: string, months: number): string => {
  if (!lastDate) return '';
  const parts = lastDate.split('/');
  if (parts.length !== 3) return '';
  const year = parseInt(parts[0]);
  const month = parseInt(parts[1]);
  const day = parseInt(parts[2]);
  let newYear = year;
  let newMonth = month + months;
  while (newMonth > 12) {
    newMonth -= 12;
    newYear += 1;
  }
  return newYear + '/' + String(newMonth).padStart(2, '0') + '/' + String(day).padStart(2, '0');
};

export const getTypeLabel = (type: string): string => {
  const labels: Record<string, string> = { powder: 'پودری', co2: 'دی اکسید کربن', foam: 'فوم', water: 'آبی' };
  return labels[type] || type;
};

export const getStatusLabel = (status: string): string => {
  const labels: Record<string, string> = { active: 'فعال', needs_recharge: 'نیاز به شارژ', expired: 'منقضی', out_of_order: 'خارج از سرویس' };
  return labels[status] || status;
};

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    needs_recharge: 'bg-yellow-100 text-yellow-800',
    expired: 'bg-red-100 text-red-800',
    out_of_order: 'bg-gray-100 text-gray-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

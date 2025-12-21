
export const toPersianNumbers = (str: string | number): string => {
  if (!str && str !== 0) return '';
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const englishDigits = '0123456789';
  return str.toString().replace(/[0-9]/g, w => persianDigits[englishDigits.indexOf(w)]);
};

export const toEnglishNumbers = (str: string): string => {
  if (!str) return '';
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const englishDigits = '0123456789';
  return str.replace(/[۰-۹]/g, w => englishDigits[persianDigits.indexOf(w)]);
};

export const isValidPersianDate = (dateStr: string): boolean => {
  const normalized = toEnglishNumbers(dateStr);
  return /^\d{4}\/\d{1,2}\/\d{1,2}$/.test(normalized);
};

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
  const parts = toEnglishNumbers(lastDate).split('/');
  if (parts.length !== 3) return '';
  let year = parseInt(parts[0]);
  let month = parseInt(parts[1]);
  let day = parseInt(parts[2]);
  
  month += months;
  while (month > 12) {
    month -= 12;
    year += 1;
  }
  return year + '/' + String(month).padStart(2, '0') + '/' + String(day).padStart(2, '0');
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

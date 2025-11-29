import React, { useState } from 'react';
import { Plus, Edit, Trash2, Download, Upload, X, FileText, FileSpreadsheet } from 'lucide-react';
import { Extinguisher, ImportPreviewItem } from '../types';
import { toPersianNumbers, getTypeLabel, getStatusLabel, getStatusColor, calculateNextDate, getRechargeInterval, getHydroTestInterval, isValidPersianDate } from '../utils';

interface ManagementProps {
  extinguishers: Extinguisher[];
  setExtinguishers: React.Dispatch<React.SetStateAction<Extinguisher[]>>;
  setError: (error: string) => void;
}

const Management: React.FC<ManagementProps> = ({ extinguishers, setExtinguishers, setError }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingExtinguisher, setEditingExtinguisher] = useState<Extinguisher | null>(null);
  const [importPreview, setImportPreview] = useState<ImportPreviewItem[]>([]);
  
  const [formData, setFormData] = useState({
    code: '', location: '', type: 'powder', capacity: '6', lastRechargeDate: '', 
    needsHydroTest: false, lastHydroTestDate: '', nextHydroTestDate: '', notes: ''
  });

  const filteredExtinguishers = extinguishers.filter(ext => {
    const matchesSearch = ext.code.toLowerCase().includes(searchTerm.toLowerCase()) || ext.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || ext.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const generateCode = () => {
    const maxNumber = extinguishers.map(ext => {
      const match = ext.code.match(/FE-(\d+)/);
      return match ? parseInt(match[1]) : 0;
    }).reduce((max, num) => Math.max(max, num), 0);
    return 'FE-' + String(maxNumber + 1).padStart(3, '0');
  };

  const resetForm = () => {
    setFormData({ code: '', location: '', type: 'powder', capacity: '6', lastRechargeDate: '', needsHydroTest: false, lastHydroTestDate: '', nextHydroTestDate: '', notes: '' });
    setShowAddModal(false);
    setEditingExtinguisher(null);
    setError('');
  };

  const handleEdit = (extinguisher: Extinguisher) => {
    setFormData({
      code: extinguisher.code, location: extinguisher.location, type: extinguisher.type,
      capacity: extinguisher.capacity, lastRechargeDate: extinguisher.lastRechargeDate,
      needsHydroTest: extinguisher.needsHydroTest || false,
      lastHydroTestDate: extinguisher.lastHydroTestDate || '',
      nextHydroTestDate: extinguisher.nextHydroTestDate || '',
      notes: extinguisher.notes
    });
    setEditingExtinguisher(extinguisher);
    setShowAddModal(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm('آیا مطمئن هستید؟')) {
      setExtinguishers(prev => prev.filter(ext => ext.id !== id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.location.trim() || !formData.lastRechargeDate.trim()) {
      setError('محل نصب و تاریخ شارژ الزامی است');
      return;
    }
    if (!isValidPersianDate(formData.lastRechargeDate)) {
      setError('فرمت تاریخ نادرست است');
      return;
    }
    if (formData.needsHydroTest && formData.lastHydroTestDate && !isValidPersianDate(formData.lastHydroTestDate)) {
      setError('فرمت تاریخ تست هیدرواستاتیک نادرست است');
      return;
    }
    setError('');
    const code = formData.code.trim() || generateCode();
    const newExtinguisher: Extinguisher = {
      id: editingExtinguisher ? editingExtinguisher.id : Date.now(),
      code: code, location: formData.location, type: formData.type, capacity: formData.capacity,
      lastRechargeDate: formData.lastRechargeDate,
      nextRechargeDate: calculateNextDate(formData.lastRechargeDate, getRechargeInterval(formData.type)),
      needsHydroTest: formData.needsHydroTest,
      lastHydroTestDate: formData.needsHydroTest ? formData.lastHydroTestDate : '',
      nextHydroTestDate: formData.needsHydroTest && formData.lastHydroTestDate ? calculateNextDate(formData.lastHydroTestDate, getHydroTestInterval(formData.type)) : '',
      status: 'active', notes: formData.notes
    };
    if (editingExtinguisher) {
      setExtinguishers(prev => prev.map(ext => ext.id === editingExtinguisher.id ? newExtinguisher : ext));
    } else {
      setExtinguishers(prev => [...prev, newExtinguisher]);
    }
    resetForm();
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        // @ts-ignore
        const XLSX = await import('https://cdn.sheetjs.com/xlsx-0.20.0/package/xlsx.mjs');
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData: any[] = XLSX.utils.sheet_to_json(firstSheet);
        
        const processedData = jsonData.map((row, index) => {
          const errors = [];
          if (!row['محل نصب']) errors.push('محل نصب ضروری است');
          if (!row['تاریخ شارژ']) errors.push('تاریخ شارژ ضروری است');
          else if (!isValidPersianDate(row['تاریخ شارژ'])) errors.push('فرمت تاریخ شارژ نادرست است');
          
          return {
            rowIndex: index + 2,
            location: row['محل نصب'] || '',
            type: row['نوع'] || 'powder',
            capacity: row['ظرفیت'] || '6',
            lastRechargeDate: row['تاریخ شارژ'] || '',
            needsHydroTest: row['تست هیدرو'] === 'بله' || false,
            lastHydroTestDate: row['تاریخ تست هیدرو'] || '',
            notes: row['توضیحات'] || '',
            errors: errors,
            isValid: errors.length === 0
          };
        });
        
        setImportPreview(processedData);
      } catch (error) {
        setError('خطا در خواندن فایل اکسل');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleImport = () => {
    const validItems = importPreview.filter(item => item.isValid);
    if (validItems.length === 0) {
      setError('هیچ ردیف معتبری وجود ندارد');
      return;
    }
    const maxNumber = extinguishers.map(ext => {
      const match = ext.code.match(/FE-(\d+)/);
      return match ? parseInt(match[1]) : 0;
    }).reduce((max, num) => Math.max(max, num), 0);
    
    const processedEntries = validItems.map((item, index) => ({
      id: Date.now() + index,
      code: 'FE-' + String(maxNumber + index + 1).padStart(3, '0'),
      location: item.location,
      type: item.type,
      capacity: item.capacity,
      lastRechargeDate: item.lastRechargeDate,
      nextRechargeDate: calculateNextDate(item.lastRechargeDate, getRechargeInterval(item.type)),
      needsHydroTest: item.needsHydroTest,
      lastHydroTestDate: item.lastHydroTestDate,
      nextHydroTestDate: item.needsHydroTest && item.lastHydroTestDate ? calculateNextDate(item.lastHydroTestDate, getHydroTestInterval(item.type)) : '',
      status: 'active',
      notes: item.notes
    }));
    
    setExtinguishers(prev => [...prev, ...processedEntries]);
    setShowImportModal(false);
    setImportPreview([]);
    setError('');
  };

  const downloadExcelTemplate = () => {
    const csvContent = 'محل نصب,نوع,ظرفیت,تاریخ شارژ,تست هیدرو,تاریخ تست هیدرو,توضیحات\nورودی اصلی,powder,6,1403/06/20,بله,1400/01/15,\nانبار,co2,5,1403/05/10,خیر,,';
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'template-extinguishers.csv';
    link.click();
  };

  const exportToCSV = () => {
    const headers = ['کد', 'محل نصب', 'نوع', 'ظرفیت', 'آخرین شارژ', 'شارژ بعدی', 'تست هیدرو', 'تاریخ تست هیدرو', 'تست هیدرو بعدی', 'وضعیت', 'توضیحات'];
    const data = filteredExtinguishers.map(ext => [
      ext.code,
      ext.location,
      getTypeLabel(ext.type),
      ext.capacity + ' کیلوگرم',
      ext.lastRechargeDate,
      ext.nextRechargeDate,
      ext.needsHydroTest ? 'بله' : 'خیر',
      ext.lastHydroTestDate || '-',
      ext.nextHydroTestDate || '-',
      getStatusLabel(ext.status),
      ext.notes || ''
    ]);
    const csvContent = [headers, ...data].map(row => row.join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    const today = new Date().toISOString().slice(0, 10);
    link.download = 'گزارش-کپسول-ها-' + today + '.csv';
    link.click();
  };

  const exportToExcel = () => {
      const rows: any[] = [];
      rows.push(['گزارش جامع کپسول‌های آتش‌نشانی']);
      rows.push(['تاریخ گزارش:', new Date().toLocaleDateString('fa-IR')]);
      rows.push(['تعداد کل:', extinguishers.length]);
      rows.push([]);
      rows.push(['کد', 'محل نصب', 'نوع', 'ظرفیت', 'آخرین شارژ', 'شارژ بعدی', 'تست هیدرو', 'تاریخ تست', 'تست بعدی', 'وضعیت', 'توضیحات']);
      
      filteredExtinguishers.forEach(ext => {
        rows.push([
          ext.code,
          ext.location,
          getTypeLabel(ext.type),
          ext.capacity + ' کیلوگرم',
          ext.lastRechargeDate,
          ext.nextRechargeDate,
          ext.needsHydroTest ? 'بله' : 'خیر',
          ext.lastHydroTestDate || '-',
          ext.nextHydroTestDate || '-',
          getStatusLabel(ext.status),
          ext.notes || ''
        ]);
      });
      
      const csvContent = rows.map(row => row.join(',')).join('\n');
      const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'گزارش-کپسول-ها-' + new Date().toISOString().slice(0, 10) + '.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="space-y-3">
          <div className="flex gap-2">
            <input type="text" placeholder="جستجو..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-1 px-3 py-2 text-sm border rounded-lg" />
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 text-sm border rounded-lg">
              <option value="all">همه</option>
              <option value="active">فعال</option>
              <option value="needs_recharge">نیاز به شارژ</option>
              <option value="expired">منقضی</option>
            </select>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={exportToExcel} className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm">
              <Download className="w-4 h-4" />گزارش جامع Excel
            </button>
            <button onClick={exportToCSV} className="flex items-center gap-2 px-3 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 text-sm">
              <FileText className="w-4 h-4" />گزارش ساده CSV
            </button>
            <button onClick={() => setShowImportModal(true)} className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm">
              <FileSpreadsheet className="w-4 h-4" />وارد کردن اکسل
            </button>
            <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
              <Plus className="w-4 h-4" />افزودن
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">کد</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">محل نصب</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">نوع</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">ظرفیت</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">شارژ بعدی</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">تست هیدرو بعدی</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">وضعیت</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredExtinguishers.length === 0 ? (
                <tr><td colSpan={8} className="px-6 py-8 text-center text-gray-500">هیچ کپسولی یافت نشد</td></tr>
              ) : (
                filteredExtinguishers.map((ext) => (
                  <tr key={ext.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{ext.code}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{ext.location}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{getTypeLabel(ext.type)}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{toPersianNumbers(ext.capacity)} کیلوگرم</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{toPersianNumbers(ext.nextRechargeDate)}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {ext.needsHydroTest && ext.nextHydroTestDate ? toPersianNumbers(ext.nextHydroTestDate) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={'px-2 py-1 text-xs font-semibold rounded-full ' + getStatusColor(ext.status)}>
                        {getStatusLabel(ext.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(ext)} className="text-blue-600 hover:text-blue-900"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(ext.id)} className="text-red-600 hover:text-red-900"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">{editingExtinguisher ? 'ویرایش' : 'افزودن'}</h3>
              <button onClick={resetForm}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="کد (خودکار)" />
              <input type="text" required value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="محل نصب *" />
              <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                <option value="powder">پودری</option>
                <option value="co2">CO₂</option>
                <option value="foam">فوم</option>
                <option value="water">آبی</option>
              </select>
              <input type="number" value={formData.capacity} onChange={(e) => setFormData({...formData, capacity: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="ظرفیت (کیلوگرم)" min="1" />
              <input type="text" required value={formData.lastRechargeDate} onChange={(e) => setFormData({...formData, lastRechargeDate: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="تاریخ شارژ * (1403/07/15)" />
              
              <div className="border-t pt-4">
                <label className="flex items-center gap-2 mb-3">
                  <input type="checkbox" checked={formData.needsHydroTest} onChange={(e) => setFormData({...formData, needsHydroTest: e.target.checked})} className="w-4 h-4" />
                  <span className="text-sm font-medium">نیاز به تست هیدرواستاتیک دارد</span>
                </label>
                {formData.needsHydroTest && (
                  <div className="space-y-3 pr-6">
                    <input type="text" value={formData.lastHydroTestDate} onChange={(e) => setFormData({...formData, lastHydroTestDate: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="تاریخ آخرین تست (1400/01/15)" />
                    <p className="text-xs text-gray-600">
                      {formData.type === 'powder' ? '⏱ تست هر ۱۲ سال' : '⏱ تست هر ۵ سال'}
                    </p>
                  </div>
                )}
              </div>
              
              <textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="توضیحات" rows={3} />
              <div className="flex gap-3">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">ذخیره</button>
                <button type="button" onClick={resetForm} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400">انصراف</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-3xl max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">وارد کردن از فایل Excel</h3>
              <button onClick={() => { setShowImportModal(false); setImportPreview([]); }}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <FileSpreadsheet className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileImport} className="hidden" id="file-upload" />
                <label htmlFor="file-upload" className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 inline-block">انتخاب فایل Excel</label>
                <p className="text-sm text-gray-500 mt-2">یا</p>
                <button onClick={downloadExcelTemplate} className="text-blue-600 hover:underline text-sm mt-1">دانلود فایل نمونه</button>
              </div>
              {importPreview.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">پیش‌نمایش ({toPersianNumbers(importPreview.length)} ردیف)</h4>
                  <div className="border rounded-lg max-h-64 overflow-y-auto">
                    {importPreview.map((item, index) => (
                      <div key={index} className={'p-3 border-b ' + (item.isValid ? 'bg-green-50' : 'bg-red-50')}>
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <span className="font-medium">ردیف {toPersianNumbers(item.rowIndex)}: </span>
                            <span>{item.location || '---'}</span>
                            <span className="mx-2">|</span>
                            <span>{item.lastRechargeDate || '---'}</span>
                            <span className="mx-2">|</span>
                            <span>{getTypeLabel(item.type)}</span>
                          </div>
                          {item.isValid ? (
                            <span className="text-green-600 text-sm">✓ معتبر</span>
                          ) : (
                            <span className="text-red-600 text-sm">{item.errors.join(', ')}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-3 mt-4">
                    <button onClick={handleImport} className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
                      وارد کردن ({toPersianNumbers(importPreview.filter(i => i.isValid).length)} ردیف معتبر)
                    </button>
                    <button onClick={() => { setShowImportModal(false); setImportPreview([]); }} className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400">
                      انصراف
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Management;

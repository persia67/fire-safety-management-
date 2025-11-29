import React, { useState, useRef } from 'react';
import { Plus, Edit, Trash2, Download, Upload, X, FileText, FileSpreadsheet, Database, RefreshCw, Save } from 'lucide-react';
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
  const fileInputRef = useRef<HTMLInputElement>(null);
  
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

  // Backup and Restore functionality
  const handleBackup = () => {
    const dataStr = JSON.stringify(extinguishers, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const date = new Date().toISOString().split('T')[0];
    link.download = `fsm_backup_${date}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRestoreClick = () => {
    fileInputRef.current?.click();
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) {
          if (window.confirm('هشدار: این کار تمام اطلاعات فعلی را با فایل پشتیبان جایگزین می‌کند. آیا ادامه می‌دهید؟')) {
            setExtinguishers(json);
            // Wait a tick to allow state to update then confirm
            setTimeout(() => alert('بازیابی اطلاعات با موفقیت انجام شد'), 100);
          }
        } else {
          setError('فرمت فایل پشتیبان نامعتبر است');
        }
      } catch (err) {
        setError('خطا در خواندن فایل پشتیبان. مطمئن شوید فایل JSON صحیح است.');
      }
      // Reset input value to allow selecting same file again
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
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
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="flex gap-2 w-full md:w-auto">
              <input type="text" placeholder="جستجو..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-1 px-3 py-2 text-sm border rounded-lg min-w-[200px]" />
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 text-sm border rounded-lg">
                <option value="all">همه</option>
                <option value="active">فعال</option>
                <option value="needs_recharge">نیاز به شارژ</option>
                <option value="expired">منقضی</option>
              </select>
            </div>
            <div className="flex gap-2 flex-wrap justify-end w-full md:w-auto">
              <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
                <Plus className="w-4 h-4" />افزودن
              </button>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 pt-3 border-t">
            <span className="text-xs font-semibold text-gray-500 py-2 ml-2">ابزارهای داده:</span>
             <button onClick={exportToExcel} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 text-xs transition-colors">
              <Download className="w-3.5 h-3.5" />Excel
            </button>
            <button onClick={exportToCSV} className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 text-teal-700 border border-teal-200 rounded-lg hover:bg-teal-100 text-xs transition-colors">
              <FileText className="w-3.5 h-3.5" />CSV
            </button>
            <button onClick={() => setShowImportModal(true)} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg hover:bg-indigo-100 text-xs transition-colors">
              <FileSpreadsheet className="w-3.5 h-3.5" />Import
            </button>
            <div className="w-px h-6 bg-gray-300 mx-1"></div>
            <button onClick={handleBackup} className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-700 border border-orange-200 rounded-lg hover:bg-orange-100 text-xs transition-colors">
              <Save className="w-3.5 h-3.5" />پشتیبان‌گیری (Backup)
            </button>
             <button onClick={handleRestoreClick} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100 text-xs transition-colors">
              <RefreshCw className="w-3.5 h-3.5" />بازیابی (Restore)
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleRestoreFile} 
              className="hidden" 
              accept=".json"
            />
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
                  <tr key={ext.id} className="hover:bg-gray-50 transition-colors">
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
                        <button onClick={() => handleEdit(ext)} className="text-blue-600 hover:text-blue-900 bg-blue-50 p-1 rounded hover:bg-blue-100 transition-colors"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(ext.id)} className="text-red-600 hover:text-red-900 bg-red-50 p-1 rounded hover:bg-red-100 transition-colors"><Trash2 className="w-4 h-4" /></button>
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
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">{editingExtinguisher ? 'ویرایش کپسول' : 'افزودن کپسول جدید'}</h3>
              <button onClick={resetForm}><X className="w-5 h-5 text-gray-500 hover:text-gray-700" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                 <div className="col-span-1">
                   <label className="block text-xs text-gray-500 mb-1">کد کپسول</label>
                   <input type="text" value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value})} className="w-full px-3 py-2 border rounded-lg bg-gray-50" placeholder="تولید خودکار" />
                 </div>
                 <div className="col-span-1">
                    <label className="block text-xs text-gray-500 mb-1">نوع خاموش کننده</label>
                    <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                      <option value="powder">پودری</option>
                      <option value="co2">CO₂</option>
                      <option value="foam">فوم</option>
                      <option value="water">آبی</option>
                    </select>
                 </div>
              </div>
              
              <div>
                 <label className="block text-xs text-gray-500 mb-1">محل نصب *</label>
                 <input type="text" required value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="مثال: ورودی ساختمان" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-xs text-gray-500 mb-1">ظرفیت (کیلوگرم)</label>
                   <input type="number" value={formData.capacity} onChange={(e) => setFormData({...formData, capacity: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="مثال: 6" min="1" />
                </div>
                <div>
                   <label className="block text-xs text-gray-500 mb-1">تاریخ شارژ *</label>
                   <input type="text" required value={formData.lastRechargeDate} onChange={(e) => setFormData({...formData, lastRechargeDate: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="1403/07/15" />
                </div>
              </div>
              
              <div className="border border-gray-100 rounded-lg p-3 bg-gray-50">
                <label className="flex items-center gap-2 mb-2">
                  <input type="checkbox" checked={formData.needsHydroTest} onChange={(e) => setFormData({...formData, needsHydroTest: e.target.checked})} className="w-4 h-4 text-blue-600 rounded" />
                  <span className="text-sm font-medium">نیاز به تست هیدرواستاتیک دارد</span>
                </label>
                {formData.needsHydroTest && (
                  <div className="space-y-2 pr-6 animate-in fade-in slide-in-from-top-2">
                    <label className="block text-xs text-gray-500">تاریخ آخرین تست</label>
                    <input type="text" value={formData.lastHydroTestDate} onChange={(e) => setFormData({...formData, lastHydroTestDate: e.target.value})} className="w-full px-3 py-2 border rounded-lg bg-white" placeholder="1400/01/15" />
                    <p className="text-xs text-blue-600 flex items-center gap-1">
                      <Database className="w-3 h-3" />
                      {formData.type === 'powder' ? 'دوره تست استاندارد: ۱۲ سال' : 'دوره تست استاندارد: ۵ سال'}
                    </p>
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-xs text-gray-500 mb-1">توضیحات تکمیلی</label>
                <textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="یادداشت..." rows={2} />
              </div>
              
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-medium">ذخیره اطلاعات</button>
                <button type="button" onClick={resetForm} className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 font-medium">انصراف</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-3xl max-h-screen overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">وارد کردن داده‌ها از اکسل</h3>
              <button onClick={() => { setShowImportModal(false); setImportPreview([]); }}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center bg-gray-50 hover:bg-gray-100 transition-colors">
                <FileSpreadsheet className="w-12 h-12 mx-auto text-green-600 mb-3" />
                <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileImport} className="hidden" id="file-upload" />
                <label htmlFor="file-upload" className="cursor-pointer bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 inline-block font-medium shadow-sm transition-transform hover:scale-105">
                  انتخاب فایل Excel
                </label>
                <p className="text-sm text-gray-500 mt-3">فرمت‌های مجاز: xlsx, xls, csv</p>
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <button onClick={downloadExcelTemplate} className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center justify-center gap-1 mx-auto">
                    <Download className="w-4 h-4" />
                    دانلود فایل نمونه استاندارد
                  </button>
                </div>
              </div>
              {importPreview.length > 0 && (
                <div className="animate-in fade-in">
                  <h4 className="font-medium mb-2 flex items-center justify-between">
                    <span>پیش‌نمایش داده‌ها</span>
                    <span className="text-xs bg-gray-200 px-2 py-1 rounded-full">{toPersianNumbers(importPreview.length)} ردیف</span>
                  </h4>
                  <div className="border rounded-lg max-h-64 overflow-y-auto">
                    {importPreview.map((item, index) => (
                      <div key={index} className={'p-3 border-b text-sm ' + (item.isValid ? 'bg-green-50/50' : 'bg-red-50/50')}>
                        <div className="flex justify-between items-center">
                          <div className="flex-1 grid grid-cols-12 gap-2 items-center">
                            <span className="font-bold col-span-1 text-gray-500">#{toPersianNumbers(item.rowIndex)}</span>
                            <span className="col-span-3 truncate">{item.location || '---'}</span>
                            <span className="col-span-3 text-center">{item.lastRechargeDate || '---'}</span>
                            <span className="col-span-2 text-center text-xs bg-white px-1 py-0.5 rounded border">{getTypeLabel(item.type)}</span>
                          </div>
                          {item.isValid ? (
                            <span className="text-green-600 text-xs font-bold flex items-center gap-1"><CheckCircle className="w-3 h-3" /> معتبر</span>
                          ) : (
                            <span className="text-red-600 text-xs flex items-center gap-1">{item.errors[0]}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-3 mt-4">
                    <button onClick={handleImport} disabled={importPreview.filter(i => i.isValid).length === 0} className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-sm">
                      تایید و افزودن ({toPersianNumbers(importPreview.filter(i => i.isValid).length)} ردیف)
                    </button>
                    <button onClick={() => { setShowImportModal(false); setImportPreview([]); }} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-medium">
                      لغو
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

// Helper icon component since it was missing in imports
const CheckCircle = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
);

export default Management;
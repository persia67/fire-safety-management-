
import React, { useState, useRef } from 'react';
import { Plus, Edit, Trash2, Download, X, FileText, FileSpreadsheet, Database, RefreshCw, Save, CheckCircle, WifiOff } from 'lucide-react';
import { Extinguisher, ImportPreviewItem } from '../types';
import { toPersianNumbers, toEnglishNumbers, getTypeLabel, getStatusLabel, getStatusColor, calculateNextDate, getRechargeInterval, getHydroTestInterval, isValidPersianDate } from '../utils';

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
  const [localError, setLocalError] = useState('');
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
      const matchFe = ext.code.match(/FE-(\d+)/);
      if (matchFe) return parseInt(matchFe[1]);
      const matchNum = ext.code.match(/^(\d+)$/);
      if (matchNum) return parseInt(matchNum[1]);
      return 0;
    }).reduce((max, num) => Math.max(max, num), 0);
    return 'FE-' + String(maxNumber + 1).padStart(3, '0');
  };

  const resetForm = () => {
    setFormData({ code: '', location: '', type: 'powder', capacity: '6', lastRechargeDate: '', needsHydroTest: false, lastHydroTestDate: '', nextHydroTestDate: '', notes: '' });
    setShowAddModal(false);
    setEditingExtinguisher(null);
    setError('');
    setLocalError('');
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
    setLocalError('');
  };

  const handleDelete = (id: number) => {
    if (window.confirm('آیا مطمئن هستید؟')) {
      setExtinguishers(prev => prev.filter(ext => ext.id !== id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    
    const normalizedRechargeDate = toEnglishNumbers(formData.lastRechargeDate);
    const normalizedHydroDate = toEnglishNumbers(formData.lastHydroTestDate);

    if (!formData.location.trim() || !normalizedRechargeDate.trim()) {
      setLocalError('محل نصب و تاریخ شارژ الزامی است');
      return;
    }
    if (!isValidPersianDate(normalizedRechargeDate)) {
      setLocalError('فرمت تاریخ شارژ نادرست است (مثال: ۱۴۰۳/۰۶/۲۰)');
      return;
    }

    const code = formData.code.trim() || generateCode();
    // Fix duplicate nextRechargeDate property
    const newExtinguisher: Extinguisher = {
      id: editingExtinguisher ? editingExtinguisher.id : Date.now(),
      code: code, location: formData.location, type: formData.type, capacity: formData.capacity,
      lastRechargeDate: normalizedRechargeDate,
      nextRechargeDate: calculateNextDate(normalizedRechargeDate, getRechargeInterval(formData.type)),
      needsHydroTest: formData.needsHydroTest,
      lastHydroTestDate: formData.needsHydroTest ? normalizedHydroDate : '',
      nextHydroTestDate: formData.needsHydroTest && normalizedHydroDate ? calculateNextDate(normalizedHydroDate, getHydroTestInterval(formData.type)) : '',
      status: 'active', notes: formData.notes
    };
    if (editingExtinguisher) {
      setExtinguishers(prev => prev.map(ext => ext.id === editingExtinguisher.id ? newExtinguisher : ext));
    } else {
      setExtinguishers(prev => [...prev, newExtinguisher]);
    }
    resetForm();
  };

  const parseTypeString = (typeStr: string): { type: string, capacity: string } => {
    const str = toEnglishNumbers(typeStr).toLowerCase();
    let type = 'powder';
    let capacity = '6';
    const capacityMatch = str.match(/(\d+)/);
    if (capacityMatch) capacity = capacityMatch[1];
    if (str.includes('co2')) type = 'co2';
    else if (str.includes('آب') || str.includes('water')) type = 'water';
    else if (str.includes('فوم') || str.includes('foam')) type = 'foam';
    return { type, capacity };
  };

  // Function to export extinguishers to Excel file
  const exportToCSV = async () => {
    try {
      // @ts-ignore
      const XLSX = await import('https://cdn.sheetjs.com/xlsx-0.20.0/package/xlsx.mjs');
      const worksheet = XLSX.utils.json_to_sheet(extinguishers.map(ext => ({
        'کد': ext.code,
        'محل نصب': ext.location,
        'نوع کپسول': getTypeLabel(ext.type),
        'ظرفیت (کیلوگرم)': ext.capacity,
        'آخرین تاریخ شارژ': ext.lastRechargeDate,
        'تاریخ شارژ بعدی': ext.nextRechargeDate,
        'نیاز به تست هیدرو': ext.needsHydroTest ? 'بله' : 'خیر',
        'وضعیت': getStatusLabel(ext.status),
        'یادداشت': ext.notes
      })));
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Extinguishers");
      XLSX.writeFile(workbook, `extinguishers_report_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (error) {
      setError('خطا در خروجی گرفتن اکسل');
    }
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
          const code = row['کد'] || row['code'] || '';
          const location = row['جایگاه کپسول'] || row['محل نصب'] || '';
          let rawRechargeDate = row['تاریخ شارژ'] || '';
          const typeString = row['نوع کپسول'] || '';
          const { type, capacity } = parseTypeString(String(typeString));
          rawRechargeDate = toEnglishNumbers(String(rawRechargeDate));
          if (rawRechargeDate.match(/^\d{2}\/\d{1,2}\/\d{1,2}$/)) rawRechargeDate = '14' + rawRechargeDate;
          if (!location) errors.push('محل نصب ضروری است');
          if (!isValidPersianDate(rawRechargeDate)) errors.push('فرمت تاریخ شارژ نادرست است');
          return {
            rowIndex: index + 2,
            code: toEnglishNumbers(String(code)),
            location: location,
            type: type,
            capacity: capacity,
            lastRechargeDate: rawRechargeDate,
            needsHydroTest: false,
            lastHydroTestDate: '',
            notes: '',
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
    if (validItems.length === 0) return;
    const maxId = extinguishers.reduce((max, ext) => Math.max(max, ext.id), 0);
    const processedEntries = validItems.map((item, index) => ({
      id: Date.now() + index,
      code: item.code || 'FE-' + String(maxId + index + 1).padStart(3, '0'),
      location: item.location,
      type: item.type,
      capacity: item.capacity,
      lastRechargeDate: item.lastRechargeDate,
      nextRechargeDate: calculateNextDate(item.lastRechargeDate, getRechargeInterval(item.type)),
      needsHydroTest: item.needsHydroTest,
      lastHydroTestDate: item.lastHydroTestDate,
      nextHydroTestDate: '',
      status: 'active',
      notes: item.notes
    }));
    setExtinguishers(prev => [...prev, ...processedEntries]);
    setShowImportModal(false);
    setImportPreview([]);
  };

  const handleBackup = () => {
    const dataStr = JSON.stringify(extinguishers, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `fsm_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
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
            
            <div className="flex items-center gap-3 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
               <WifiOff className="w-4 h-4 text-gray-400" />
               <span className="text-xs text-gray-500 font-medium">ذخیره‌سازی آفلاین فعال است</span>
            </div>

            <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition-transform active:scale-95">
              <Plus className="w-4 h-4" />افزودن کپسول
            </button>
          </div>
          
          <div className="flex flex-wrap gap-2 pt-3 border-t">
            <span className="text-xs font-semibold text-gray-500 py-2 ml-2">ابزارهای داده:</span>
             <button onClick={() => exportToCSV()} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 text-xs">
              <Download className="w-3.5 h-3.5" />خروجی Excel
            </button>
            <button onClick={() => setShowImportModal(true)} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg hover:bg-indigo-100 text-xs">
              <FileSpreadsheet className="w-3.5 h-3.5" />وارد کردن (Import)
            </button>
            <div className="flex-1"></div>
            <button onClick={handleBackup} className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-700 border border-orange-200 rounded-lg hover:bg-orange-100 text-xs">
              <Save className="w-3.5 h-3.5" />پشتیبان‌گیری (Backup)
            </button>
             <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100 text-xs">
              <RefreshCw className="w-3.5 h-3.5" />بازیابی (Restore)
            </button>
            <input type="file" ref={fileInputRef} onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = (ev) => {
                try {
                  const data = JSON.parse(ev.target?.result as string);
                  if (Array.isArray(data)) setExtinguishers(data);
                } catch (err) { setError('فایل نامعتبر است'); }
              };
              reader.readAsText(file);
            }} className="hidden" accept=".json" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">کد</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">محل نصب</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">نوع</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">ظرفیت</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">شارژ بعدی</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">وضعیت</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredExtinguishers.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-400 italic">هیچ کپسولی ثبت نشده است</td></tr>
              ) : (
                filteredExtinguishers.map((ext) => (
                  <tr key={ext.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">{ext.code}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{ext.location}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{getTypeLabel(ext.type)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{toPersianNumbers(ext.capacity)} کیلوگرم</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{toPersianNumbers(ext.nextRechargeDate)}</td>
                    <td className="px-6 py-4">
                      <span className={'px-3 py-1 text-xs font-bold rounded-full ' + getStatusColor(ext.status)}>
                        {getStatusLabel(ext.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(ext)} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-lg"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(ext.id)} className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg"><Trash2 className="w-4 h-4" /></button>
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
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">{editingExtinguisher ? 'ویرایش اطلاعات کپسول' : 'ثبت کپسول جدید'}</h3>
              <button onClick={resetForm} className="p-1 hover:bg-gray-100 rounded-full transition-colors"><X className="w-6 h-6 text-gray-400" /></button>
            </div>
            
            {localError && (
              <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm mb-6 border border-red-100 font-bold">
                {localError}
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-xs font-bold text-gray-500 mb-2 mr-1">کد کپسول</label>
                   <input type="text" value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="تولید خودکار" />
                 </div>
                 <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 mr-1">نوع خاموش‌کننده</label>
                    <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
                      <option value="powder">پودری</option>
                      <option value="co2">CO₂</option>
                      <option value="foam">فوم</option>
                      <option value="water">آبی</option>
                    </select>
                 </div>
              </div>
              
              <div>
                 <label className="block text-xs font-bold text-gray-500 mb-2 mr-1">محل نصب *</label>
                 <input type="text" required value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="مثال: ورودی سالن تولید" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-xs font-bold text-gray-500 mb-2 mr-1">ظرفیت (kg)</label>
                   <input type="number" value={formData.capacity} onChange={(e) => setFormData({...formData, capacity: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="6" min="1" />
                </div>
                <div>
                   <label className="block text-xs font-bold text-gray-500 mb-2 mr-1">آخرین تاریخ شارژ *</label>
                   <input type="text" required value={formData.lastRechargeDate} onChange={(e) => setFormData({...formData, lastRechargeDate: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="۱۴۰۳/۰۸/۲۷" />
                </div>
              </div>
              
              <div className="pt-4 border-t border-gray-50 flex gap-4">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 font-bold shadow-lg shadow-blue-100 transition-all active:scale-95">ذخیره اطلاعات</button>
                <button type="button" onClick={resetForm} className="px-6 py-3 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 font-bold transition-all">لغو</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-2xl shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">وارد کردن گروهی از فایل اکسل</h3>
              <button onClick={() => { setShowImportModal(false); setImportPreview([]); }}><X className="w-6 h-6 text-gray-400" /></button>
            </div>
            
            <div className="border-2 border-dashed border-gray-200 rounded-2xl p-10 text-center bg-gray-50/50">
              <FileSpreadsheet className="w-16 h-16 mx-auto text-indigo-400 mb-4" />
              <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileImport} className="hidden" id="file-upload" />
              <label htmlFor="file-upload" className="cursor-pointer bg-indigo-600 text-white px-8 py-3 rounded-xl hover:bg-indigo-700 inline-block font-bold shadow-lg shadow-indigo-100 transition-all active:scale-95">
                انتخاب فایل اکسل
              </label>
              <p className="text-sm text-gray-400 mt-4">فایل شما باید شامل ستون‌های «محل نصب» و «تاریخ شارژ» باشد.</p>
            </div>

            {importPreview.length > 0 && (
              <div className="mt-6 space-y-4">
                <div className="max-h-60 overflow-y-auto border border-gray-100 rounded-xl">
                  {importPreview.map((item, idx) => (
                    <div key={idx} className={`p-3 border-b border-gray-50 flex items-center justify-between text-sm ${item.isValid ? 'bg-green-50/30' : 'bg-red-50/30'}`}>
                      <span className="font-bold text-gray-700">{item.location || 'بدون محل'}</span>
                      {item.isValid ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <span className="text-red-500 text-xs">{item.errors[0]}</span>
                      )}
                    </div>
                  ))}
                </div>
                <button onClick={handleImport} className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 shadow-lg shadow-green-100">
                  تایید و افزودن موارد معتبر ({toPersianNumbers(importPreview.filter(i => i.isValid).length)} مورد)
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Management;

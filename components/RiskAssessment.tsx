import React, { useState } from 'react';
import { Brain, Loader, XCircle } from 'lucide-react';
import { RiskForms } from '../types';
import { toPersianNumbers } from '../utils';

interface RiskAssessmentProps {
  setError: (error: string) => void;
}

const RiskAssessment: React.FC<RiskAssessmentProps> = ({ setError }) => {
  const [selectedRiskModel, setSelectedRiskModel] = useState<keyof RiskForms | ''>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);

  const [riskAssessmentForms, setRiskAssessmentForms] = useState<RiskForms>({
    nfpa: { buildingArea: '', occupancyType: 'light', fireLoadDensity: '', travelDistance: '', sprinklerSystem: false, alarmSystem: false, emergencyLighting: false, exitSigns: false },
    iso: { fireClass: 'A', buildingHeight: '', combustibleMaterials: '', electricalEquipment: '', chemicalStorage: false, ignitionSources: '', employeeTraining: 'none' },
    gretener: { fireLoad: '', combustibility: '1', smokeProduction: '1', toxicity: '1', buildingHeight: '', fireCompartmentArea: '', evacuationRoutes: '', fireResistance: '' },
    dow: { materialFactor: '', generalProcessHazards: '', specialProcessHazards: '', fireProtection: '', materialIsolation: false, emergencyResponse: '' }
  });

  const analyzeRiskWithAI = async () => {
    setIsAnalyzing(true);
    setError('');
    
    setTimeout(() => {
      // @ts-ignore
      const formData = riskAssessmentForms[selectedRiskModel];
      let riskScore = 0;
      let criticalIssues: string[] = [];
      let warnings: string[] = [];
      let recommendations: string[] = [];
      
      if (selectedRiskModel === 'nfpa') {
        const area = parseFloat(formData.buildingArea) || 0;
        const travelDist = parseFloat(formData.travelDistance) || 0;
        
        if (area > 5000) {
          riskScore += 30;
          criticalIssues.push('مساحت ساختمان بیش از حد مجاز است');
          recommendations.push('تقسیم‌بندی ساختمان به بخش‌های کوچکتر با دیوارهای مقاوم در برابر آتش');
        }
        
        if (travelDist > 23) {
          riskScore += 25;
          criticalIssues.push('فاصله تا نزدیکترین کپسول بیش از ۲۳ متر است');
          recommendations.push('نصب کپسول‌های اضافی برای کاهش فاصله طی شده');
        }
        
        if (!formData.sprinklerSystem) {
          riskScore += 20;
          warnings.push('عدم وجود سیستم اسپرینکلر');
          recommendations.push('نصب سیستم اسپرینکلر اتوماتیک');
        }
        
        if (!formData.alarmSystem) {
          riskScore += 15;
          warnings.push('عدم وجود سیستم اعلام حریق');
          recommendations.push('نصب سیستم اعلام حریق با حسگرهای دود و حرارت');
        }
        
        if (!formData.emergencyLighting) {
          riskScore += 10;
          warnings.push('عدم وجود روشنایی اضطراری');
          recommendations.push('نصب چراغ‌های اضطراری در مسیرهای خروج');
        }
        
        if (formData.occupancyType === 'high') {
          riskScore += 20;
          recommendations.push('افزایش تعداد کپسول‌ها به دلیل بار آتش بالا');
          recommendations.push('بازرسی‌های هفتگی به جای ماهانه');
        }
      } else if (selectedRiskModel === 'iso') {
        if (formData.chemicalStorage) {
          riskScore += 35;
          criticalIssues.push('وجود مواد شیمیایی قابل اشتعال');
          recommendations.push('ایجاد انبار مجزا برای مواد شیمیایی با تهویه مناسب');
          recommendations.push('استفاده از کپسول‌های CO₂ در محل ذخیره مواد شیمیایی');
        }
        
        const buildingHeight = parseFloat(formData.buildingHeight) || 0;
        if (buildingHeight > 5) {
          riskScore += 25;
          warnings.push('ساختمان بلند مرتبه');
          recommendations.push('نصب سیستم اطفاء حریق خودکار');
          recommendations.push('تجهیز راه پله‌ها به کپسول و هیدرانت');
        }
        
        if (formData.employeeTraining === 'none') {
          riskScore += 20;
          criticalIssues.push('عدم آموزش پرسنل');
          recommendations.push('برگزاری دوره‌های آموزشی ایمنی آتش‌نشانی');
          recommendations.push('مانورهای تخلیه ساختمان هر ۶ ماه یکبار');
        }
      }
      // Simple mockup logic for other models to avoid empty analysis
      if (selectedRiskModel === 'gretener' || selectedRiskModel === 'dow') {
          riskScore += 50;
          warnings.push('تحلیل کامل این مدل نیازمند داده‌های بیشتر است');
          recommendations.push('مشاوره با متخصص ایمنی');
      }
      
      riskScore = Math.min(riskScore, 100);
      const riskLevel = riskScore > 70 ? 'critical' : riskScore > 40 ? 'high' : riskScore > 20 ? 'medium' : 'low';
      
      const radarData = [
        { subject: 'تجهیزات', score: Math.max(0, 100 - riskScore) },
        { subject: 'ساختار', score: Math.random() * 40 + 60 },
        { subject: 'آموزش', score: Math.random() * 30 + 50 },
        { subject: 'مدیریت', score: Math.random() * 35 + 55 },
        { subject: 'فرآیندها', score: Math.random() * 25 + 60 }
      ];
      
      setAiAnalysis({
        riskScore: riskScore,
        riskLevel: riskLevel,
        criticalIssues: criticalIssues,
        warnings: warnings,
        recommendations: [...recommendations, 'بازرسی دوره‌ای ماهانه تمام تجهیزات'],
        modelUsed: selectedRiskModel,
        radarData: radarData,
        priority: { immediate: criticalIssues.length, shortTerm: warnings.length, longTerm: recommendations.length }
      });
      
      setIsAnalyzing(false);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold mb-6">ارزیابی ریسک با مدل‌های استاندارد جهانی</h2>
        
        <div className="mb-6">
          <label className="block text-sm font-medium mb-3">انتخاب مدل ارزیابی ریسک:</label>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            <button onClick={() => setSelectedRiskModel('nfpa')} className={'p-4 border-2 rounded-lg text-right hover:shadow-md transition-all ' + (selectedRiskModel === 'nfpa' ? 'border-blue-500 bg-blue-50' : 'border-gray-200')}>
              <div className="font-bold text-blue-600">NFPA 10</div>
              <div className="text-xs text-gray-600 mt-1">استاندارد آمریکا</div>
            </button>
            <button onClick={() => setSelectedRiskModel('iso')} className={'p-4 border-2 rounded-lg text-right hover:shadow-md transition-all ' + (selectedRiskModel === 'iso' ? 'border-green-500 bg-green-50' : 'border-gray-200')}>
              <div className="font-bold text-green-600">ISO 3941</div>
              <div className="text-xs text-gray-600 mt-1">استاندارد بین‌المللی</div>
            </button>
            <button onClick={() => setSelectedRiskModel('gretener')} className={'p-4 border-2 rounded-lg text-right hover:shadow-md transition-all ' + (selectedRiskModel === 'gretener' ? 'border-purple-500 bg-purple-50' : 'border-gray-200')}>
              <div className="font-bold text-purple-600">Gretener</div>
              <div className="text-xs text-gray-600 mt-1">روش گرتنر سوئیس</div>
            </button>
            <button onClick={() => setSelectedRiskModel('dow')} className={'p-4 border-2 rounded-lg text-right hover:shadow-md transition-all ' + (selectedRiskModel === 'dow' ? 'border-orange-500 bg-orange-50' : 'border-gray-200')}>
              <div className="font-bold text-orange-600">Dow F&EI</div>
              <div className="text-xs text-gray-600 mt-1">شاخص دو</div>
            </button>
          </div>
        </div>

        {selectedRiskModel === 'nfpa' && (
          <div className="border rounded-lg p-6 bg-blue-50">
            <h3 className="font-bold text-lg mb-4 text-blue-800">فرم ارزیابی NFPA 10</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium mb-2">مساحت ساختمان (متر مربع)</label>
                <input type="number" value={riskAssessmentForms.nfpa.buildingArea} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, nfpa: {...riskAssessmentForms.nfpa, buildingArea: e.target.value}})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">نوع اشغال</label>
                <select value={riskAssessmentForms.nfpa.occupancyType} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, nfpa: {...riskAssessmentForms.nfpa, occupancyType: e.target.value}})} className="w-full px-3 py-2 border rounded-lg">
                  <option value="light">سبک (دفاتر)</option>
                  <option value="ordinary">معمولی (فروشگاه‌ها)</option>
                  <option value="high">سنگین (کارخانه‌ها)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">چگالی بار آتش (MJ/m²)</label>
                <input type="number" value={riskAssessmentForms.nfpa.fireLoadDensity} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, nfpa: {...riskAssessmentForms.nfpa, fireLoadDensity: e.target.value}})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">فاصله طی شده تا کپسول (متر)</label>
                <input type="number" value={riskAssessmentForms.nfpa.travelDistance} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, nfpa: {...riskAssessmentForms.nfpa, travelDistance: e.target.value}})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-3">تجهیزات ایمنی موجود:</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={riskAssessmentForms.nfpa.sprinklerSystem} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, nfpa: {...riskAssessmentForms.nfpa, sprinklerSystem: e.target.checked}})} className="w-4 h-4" />
                    <span className="text-sm">سیستم اسپرینکلر</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={riskAssessmentForms.nfpa.alarmSystem} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, nfpa: {...riskAssessmentForms.nfpa, alarmSystem: e.target.checked}})} className="w-4 h-4" />
                    <span className="text-sm">سیستم اعلام حریق</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={riskAssessmentForms.nfpa.emergencyLighting} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, nfpa: {...riskAssessmentForms.nfpa, emergencyLighting: e.target.checked}})} className="w-4 h-4" />
                    <span className="text-sm">روشنایی اضطراری</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={riskAssessmentForms.nfpa.exitSigns} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, nfpa: {...riskAssessmentForms.nfpa, exitSigns: e.target.checked}})} className="w-4 h-4" />
                    <span className="text-sm">تابلوهای خروج</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedRiskModel === 'iso' && (
          <div className="border rounded-lg p-6 bg-green-50">
            <h3 className="font-bold text-lg mb-4 text-green-800">فرم ارزیابی ISO 3941</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium mb-2">کلاس آتش</label>
                <select value={riskAssessmentForms.iso.fireClass} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, iso: {...riskAssessmentForms.iso, fireClass: e.target.value}})} className="w-full px-3 py-2 border rounded-lg">
                  <option value="A">کلاس A (مواد جامد)</option>
                  <option value="B">کلاس B (مایعات)</option>
                  <option value="C">کلاس C (گازها)</option>
                  <option value="D">کلاس D (فلزات)</option>
                  <option value="K">کلاس K (روغن‌های آشپزی)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">ارتفاع ساختمان (طبقات)</label>
                <input type="number" value={riskAssessmentForms.iso.buildingHeight} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, iso: {...riskAssessmentForms.iso, buildingHeight: e.target.value}})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">مواد قابل احتراق (درصد)</label>
                <input type="number" value={riskAssessmentForms.iso.combustibleMaterials} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, iso: {...riskAssessmentForms.iso, combustibleMaterials: e.target.value}})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">تجهیزات الکتریکی (تعداد)</label>
                <input type="number" value={riskAssessmentForms.iso.electricalEquipment} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, iso: {...riskAssessmentForms.iso, electricalEquipment: e.target.value}})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">منابع احتراق (تعداد)</label>
                <input type="number" value={riskAssessmentForms.iso.ignitionSources} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, iso: {...riskAssessmentForms.iso, ignitionSources: e.target.value}})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">سطح آموزش پرسنل</label>
                <select value={riskAssessmentForms.iso.employeeTraining} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, iso: {...riskAssessmentForms.iso, employeeTraining: e.target.value}})} className="w-full px-3 py-2 border rounded-lg">
                  <option value="none">بدون آموزش</option>
                  <option value="basic">آموزش پایه</option>
                  <option value="advanced">آموزش پیشرفته</option>
                  <option value="professional">حرفه‌ای</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={riskAssessmentForms.iso.chemicalStorage} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, iso: {...riskAssessmentForms.iso, chemicalStorage: e.target.checked}})} className="w-4 h-4" />
                  <span className="text-sm">ذخیره مواد شیمیایی خطرناک</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {selectedRiskModel === 'gretener' && (
          <div className="border rounded-lg p-6 bg-purple-50">
            <h3 className="font-bold text-lg mb-4 text-purple-800">فرم ارزیابی Gretener Method</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium mb-2">بار آتش (MJ/m²)</label>
                <input type="number" value={riskAssessmentForms.gretener.fireLoad} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, gretener: {...riskAssessmentForms.gretener, fireLoad: e.target.value}})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              {/* Simplified for brevity - in a real app, include all fields */}
              <div>
                <label className="block text-sm font-medium mb-2">ضریب قابلیت احتراق (۰.۸-۱.۶)</label>
                <input type="number" step="0.1" value={riskAssessmentForms.gretener.combustibility} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, gretener: {...riskAssessmentForms.gretener, combustibility: e.target.value}})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
               <div>
                <label className="block text-sm font-medium mb-2">ضریب تولید دود (۱-۱.۵)</label>
                <input type="number" step="0.1" value={riskAssessmentForms.gretener.smokeProduction} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, gretener: {...riskAssessmentForms.gretener, smokeProduction: e.target.value}})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
            </div>
          </div>
        )}

        {selectedRiskModel === 'dow' && (
          <div className="border rounded-lg p-6 bg-orange-50">
            <h3 className="font-bold text-lg mb-4 text-orange-800">فرم ارزیابی Dow Fire & Explosion Index</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium mb-2">ضریب ماده (۱-۴۰)</label>
                <input type="number" value={riskAssessmentForms.dow.materialFactor} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, dow: {...riskAssessmentForms.dow, materialFactor: e.target.value}})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              {/* Simplified for brevity */}
               <div>
                <label className="block text-sm font-medium mb-2">خطرات عمومی فرآیند (۰-۸)</label>
                <input type="number" value={riskAssessmentForms.dow.generalProcessHazards} onChange={(e) => setRiskAssessmentForms({...riskAssessmentForms, dow: {...riskAssessmentForms.dow, generalProcessHazards: e.target.value}})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
            </div>
          </div>
        )}

        {selectedRiskModel && (
          <div className="mt-6">
            <button onClick={analyzeRiskWithAI} disabled={isAnalyzing} className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg hover:from-purple-700 hover:to-pink-700 font-bold flex items-center justify-center gap-2 disabled:opacity-50">
              {isAnalyzing ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  در حال تحلیل با هوش مصنوعی...
                </>
              ) : (
                <>
                  <Brain className="w-5 h-5" />
                  تحلیل هوشمند و ارائه اقدامات اصلاحی
                </>
              )}
            </button>
          </div>
        )}

        {aiAnalysis && (
          <div className="mt-8 space-y-6">
            <div className={'border-2 rounded-lg p-6 ' + (aiAnalysis.riskLevel === 'critical' ? 'bg-red-50 border-red-300' : aiAnalysis.riskLevel === 'high' ? 'bg-orange-50 border-orange-300' : aiAnalysis.riskLevel === 'medium' ? 'bg-yellow-50 border-yellow-300' : 'bg-green-50 border-green-300')}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold">نتیجه تحلیل هوش مصنوعی</h3>
                <div className="text-right">
                  <div className={'text-3xl font-bold ' + (aiAnalysis.riskLevel === 'critical' ? 'text-red-600' : aiAnalysis.riskLevel === 'high' ? 'text-orange-600' : aiAnalysis.riskLevel === 'medium' ? 'text-yellow-600' : 'text-green-600')}>
                    {toPersianNumbers(aiAnalysis.riskScore)}
                  </div>
                  <div className="text-sm text-gray-600">امتیاز ریسک از ۱۰۰</div>
                </div>
              </div>

              {aiAnalysis.criticalIssues.length > 0 && (
                <div className="bg-red-100 border border-red-300 rounded-lg p-4 mb-4">
                  <h4 className="font-bold text-red-800 mb-3 flex items-center gap-2">
                    <XCircle className="w-5 h-5" />
                    موارد بحرانی - اقدام فوری
                  </h4>
                  <ul className="space-y-2">
                    {aiAnalysis.criticalIssues.map((issue: string, index: number) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-red-800">
                        <span className="mt-1">❌</span>
                        <span className="font-medium">{issue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="bg-white rounded-lg p-4">
                <h4 className="font-bold mb-3 flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-600" />
                  اقدامات اصلاحی پیشنهادی
                </h4>
                <ul className="space-y-3">
                  {aiAnalysis.recommendations.map((rec: string, index: number) => (
                    <li key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                      <span className="text-blue-600 font-bold mt-0.5">{toPersianNumbers(index + 1)}</span>
                      <span className="text-sm flex-1">{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RiskAssessment;
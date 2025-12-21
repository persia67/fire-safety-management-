
import React, { useState } from 'react';
import { Brain, Loader, XCircle } from 'lucide-react';
import { RiskForms } from '../types';
import { toPersianNumbers } from '../utils';
import { GoogleGenAI, Type } from "@google/genai";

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
    if (!selectedRiskModel) return;
    setIsAnalyzing(true);
    setError('');
    setAiAnalysis(null);
    
    try {
      // @ts-ignore
      const formData = riskAssessmentForms[selectedRiskModel];
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `Analyze the following fire safety risk assessment data based on the ${selectedRiskModel.toUpperCase()} model.
      Data: ${JSON.stringify(formData)}
      
      Provide a detailed analysis including a risk score (0-100), risk level, critical issues, warnings, recommendations, and radar chart data points (subjects and scores 0-100).
      Return ONLY JSON.`;

      const response = await ai.models.generateContent({
        // Using gemini-3-pro-preview for complex reasoning and advanced risk assessment tasks
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    riskScore: { type: Type.NUMBER },
                    riskLevel: { type: Type.STRING, enum: ['critical', 'high', 'medium', 'low'] },
                    criticalIssues: { type: Type.ARRAY, items: { type: Type.STRING } },
                    warnings: { type: Type.ARRAY, items: { type: Type.STRING } },
                    recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                    radarData: { 
                        type: Type.ARRAY, 
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                subject: { type: Type.STRING },
                                score: { type: Type.NUMBER }
                            }
                        }
                    }
                }
            }
        }
      });

      // Extract text directly from the property
      const analysisResult = JSON.parse(response.text || '{}');
      
      setAiAnalysis({
        ...analysisResult,
        modelUsed: selectedRiskModel,
        priority: { 
            immediate: analysisResult.criticalIssues?.length || 0, 
            shortTerm: analysisResult.warnings?.length || 0, 
            longTerm: analysisResult.recommendations?.length || 0 
        }
      });

    } catch (err) {
      console.error("AI Analysis Failed", err);
      setError('خطا در تحلیل هوشمند. لطفا اتصال اینترنت خود را بررسی کنید.');
    } finally {
      setIsAnalyzing(false);
    }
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
                <h3 className="text-2xl font-bold">نتیجه تحلیل هوش مصنوعی (Gemini)</h3>
                <div className="text-right">
                  <div className={'text-3xl font-bold ' + (aiAnalysis.riskLevel === 'critical' ? 'text-red-600' : aiAnalysis.riskLevel === 'high' ? 'text-orange-600' : aiAnalysis.riskLevel === 'medium' ? 'text-yellow-600' : 'text-green-600')}>
                    {toPersianNumbers(aiAnalysis.riskScore || 0)}
                  </div>
                  <div className="text-sm text-gray-600">امتیاز ریسک از ۱۰۰</div>
                </div>
              </div>

              {aiAnalysis.criticalIssues?.length > 0 && (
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
                  {aiAnalysis.recommendations?.map((rec: string, index: number) => (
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

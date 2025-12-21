
import React, { useState } from 'react';
import { Calculator, CheckCircle, Loader } from 'lucide-react';
import { BuildingData } from '../types';
import { toPersianNumbers } from '../utils';
import { GoogleGenAI, Type } from "@google/genai";

const AIPrediction: React.FC = () => {
  const [buildingData, setBuildingData] = useState<BuildingData>({
    buildingArea: '', buildingType: 'office', floors: '', occupants: '',
    hasHazardousMaterials: false, hasKitchen: false, electricalLoad: 'low',
    industryType: 'general', locations: []
  });
  const [aiPrediction, setAiPrediction] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const calculateAIPrediction = async () => {
    setIsLoading(true);
    setAiPrediction(null);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    try {
        const prompt = `Estimate the required fire extinguishing equipment for a building with the following characteristics:
        ${JSON.stringify(buildingData)}
        
        Provide a calculated total count of extinguishers, their distribution by type (powder, co2, foam, water), a list of additional equipment, risk level (high/medium/low), recommendations list, and a confidence score (0-100).
        Return ONLY JSON.`;

        const response = await ai.models.generateContent({
            // Using gemini-3-pro-preview for complex text tasks and equipment estimation reasoning
            model: 'gemini-3-pro-preview',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        total: { type: Type.NUMBER },
                        distribution: {
                            type: Type.OBJECT,
                            properties: {
                                powder: { type: Type.NUMBER },
                                co2: { type: Type.NUMBER },
                                foam: { type: Type.NUMBER },
                                water: { type: Type.NUMBER }
                            }
                        },
                        additionalEquipment: { type: Type.ARRAY, items: { type: Type.STRING } },
                        riskLevel: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
                        recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                        confidence: { type: Type.NUMBER }
                    }
                }
            }
        });

        // Use the .text property directly as per the latest SDK guidelines
        const result = JSON.parse(response.text || '{}');
        setAiPrediction(result);

    } catch (error) {
        console.error("Prediction Error", error);
        alert("خطا در محاسبه پیش‌بینی. لطفا دوباره تلاش کنید.");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
          <Calculator className="w-8 h-8 text-purple-600" />
          پیش‌بینی هوشمند تجهیزات اطفاء حریق
        </h2>

        <div className="grid gap-6 md:grid-cols-2 mb-6">
          <div>
            <label className="block text-sm font-medium mb-2">مساحت ساختمان (متر مربع)</label>
            <input type="number" value={buildingData.buildingArea} onChange={(e) => setBuildingData({...buildingData, buildingArea: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="مثال: 500" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">نوع صنعت / ساختمان</label>
            <select value={buildingData.buildingType} onChange={(e) => setBuildingData({...buildingData, buildingType: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
              <option value="office">دفتر اداری</option>
              <option value="warehouse">انبار</option>
              <option value="factory">کارخانه / صنعتی</option>
              <option value="hospital">بیمارستان</option>
              <option value="school">مدرسه</option>
              <option value="restaurant">رستوران</option>
              <option value="hotel">هتل</option>
              <option value="shopping">مرکز خرید</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">تعداد طبقات</label>
            <input type="number" value={buildingData.floors} onChange={(e) => setBuildingData({...buildingData, floors: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="مثال: 3" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">تعداد افراد</label>
            <input type="number" value={buildingData.occupants} onChange={(e) => setBuildingData({...buildingData, occupants: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="مثال: 50" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">بار الکتریکی</label>
            <select value={buildingData.electricalLoad} onChange={(e) => setBuildingData({...buildingData, electricalLoad: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
              <option value="low">کم</option>
              <option value="medium">متوسط</option>
              <option value="high">زیاد</option>
            </select>
          </div>
          <div className="flex flex-col gap-3">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={buildingData.hasHazardousMaterials} onChange={(e) => setBuildingData({...buildingData, hasHazardousMaterials: e.target.checked})} className="w-4 h-4" />
              <span className="text-sm">مواد خطرناک دارد</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={buildingData.hasKitchen} onChange={(e) => setBuildingData({...buildingData, hasKitchen: e.target.checked})} className="w-4 h-4" />
              <span className="text-sm">آشپزخانه دارد</span>
            </label>
          </div>
        </div>

        <button onClick={calculateAIPrediction} disabled={isLoading} className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg hover:from-purple-700 hover:to-blue-700 font-bold flex items-center justify-center gap-2 disabled:opacity-50">
          {isLoading ? <Loader className="w-5 h-5 animate-spin" /> : <Calculator className="w-5 h-5" />}
          {isLoading ? 'در حال محاسبه...' : 'محاسبه با هوش مصنوعی (Gemini)'}
        </button>

        {aiPrediction && (
          <div className="mt-8 space-y-6">
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200 rounded-lg p-6">
              <h3 className="text-xl font-bold mb-4">نتیجه پیش‌بینی هوشمند</h3>

              <div className="grid gap-4 md:grid-cols-3 mb-6">
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-3xl font-bold text-purple-600">{toPersianNumbers(aiPrediction.total || 0)}</div>
                  <div className="text-sm text-gray-600 mt-1">کل کپسول مورد نیاز</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className={'text-3xl font-bold ' + (aiPrediction.riskLevel === 'high' ? 'text-red-600' : aiPrediction.riskLevel === 'medium' ? 'text-orange-600' : 'text-green-600')}>
                    {aiPrediction.riskLevel === 'high' ? 'بالا' : aiPrediction.riskLevel === 'medium' ? 'متوسط' : 'پایین'}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">سطح ریسک</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-3xl font-bold text-green-600">{toPersianNumbers(aiPrediction.additionalEquipment?.length || 0)}</div>
                  <div className="text-sm text-gray-600 mt-1">تجهیزات اضافی</div>
                </div>
              </div>

              {aiPrediction.distribution && (
                <div className="bg-white rounded-lg p-4 mb-4">
                  <h4 className="font-bold mb-3">توزیع کپسول‌های پیشنهادی:</h4>
                  <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
                    <div className="text-center p-3 bg-blue-50 rounded">
                      <div className="text-2xl font-bold text-blue-600">{toPersianNumbers(aiPrediction.distribution.powder || 0)}</div>
                      <div className="text-sm text-gray-600">پودری</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded">
                      <div className="text-2xl font-bold text-green-600">{toPersianNumbers(aiPrediction.distribution.co2 || 0)}</div>
                      <div className="text-sm text-gray-600">CO₂</div>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 rounded">
                      <div className="text-2xl font-bold text-yellow-600">{toPersianNumbers(aiPrediction.distribution.foam || 0)}</div>
                      <div className="text-sm text-gray-600">فوم</div>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded">
                      <div className="text-2xl font-bold text-purple-600">{toPersianNumbers(aiPrediction.distribution.water || 0)}</div>
                      <div className="text-sm text-gray-600">آبی</div>
                    </div>
                  </div>
                </div>
              )}

              {aiPrediction.additionalEquipment?.length > 0 && (
                <div className="bg-white rounded-lg p-4 mb-4">
                  <h4 className="font-bold mb-3">تجهیزات اضافی پیشنهادی:</h4>
                  <ul className="space-y-2">
                    {aiPrediction.additionalEquipment.map((equipment: string, index: number) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span>{equipment}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {aiPrediction.recommendations?.length > 0 && (
                <div className="bg-white rounded-lg p-4">
                  <h4 className="font-bold mb-3">توصیه‌های نصب و نگهداری:</h4>
                  <ul className="space-y-2">
                    {aiPrediction.recommendations.map((rec: string, index: number) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <span className="text-green-600 mt-1">✓</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIPrediction;

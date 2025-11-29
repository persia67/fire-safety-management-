import React, { useState } from 'react';
import { Calculator, CheckCircle } from 'lucide-react';
import { BuildingData } from '../types';
import { toPersianNumbers } from '../utils';

const AIPrediction: React.FC = () => {
  const [buildingData, setBuildingData] = useState<BuildingData>({
    buildingArea: '', buildingType: 'office', floors: '', occupants: '',
    hasHazardousMaterials: false, hasKitchen: false, electricalLoad: 'low',
    industryType: 'general', locations: []
  });
  const [aiPrediction, setAiPrediction] = useState<any>(null);

  const calculateAIPrediction = () => {
    const area = parseFloat(buildingData.buildingArea) || 0;
    const floors = parseFloat(buildingData.floors) || 1;
    let baseExtinguishers = Math.ceil(area / 200);
    
    const typeMultipliers: Record<string, number> = {
      office: 1.0, warehouse: 1.3, factory: 1.5, hospital: 1.4,
      school: 1.2, restaurant: 1.6, hotel: 1.3, shopping: 1.4
    };
    
    baseExtinguishers *= (typeMultipliers[buildingData.buildingType] || 1.0);
    baseExtinguishers *= floors * 0.8;
    if (buildingData.hasHazardousMaterials) baseExtinguishers *= 1.5;
    if (buildingData.hasKitchen) baseExtinguishers += 2;
    
    const loadMultipliers: Record<string, number> = { low: 1.0, medium: 1.2, high: 1.4 };
    baseExtinguishers *= (loadMultipliers[buildingData.electricalLoad] || 1.0);
    
    const totalExtinguishers = Math.ceil(baseExtinguishers);
    
    const distribution = {
      powder: Math.ceil(totalExtinguishers * 0.5),
      co2: Math.ceil(totalExtinguishers * 0.25),
      foam: Math.ceil(totalExtinguishers * 0.15),
      water: Math.ceil(totalExtinguishers * 0.1)
    };
    
    const additionalEquipment = [];
    if (buildingData.buildingType === 'factory') {
      additionalEquipment.push('سیستم اسپرینکلر اتوماتیک');
      additionalEquipment.push('دتکتورهای حرارتی و دود');
      additionalEquipment.push('هیدرانت‌های آتش‌نشانی');
    }
    if (buildingData.hasHazardousMaterials) {
      additionalEquipment.push('سیستم اطفاء گازی FM-200');
      additionalEquipment.push('کابینت آتش‌نشانی با شلنگ');
    }
    if (buildingData.hasKitchen) {
      additionalEquipment.push('سیستم اطفاء خودکار آشپزخانه (Ansul)');
      additionalEquipment.push('پتوی آتش‌نشانی');
    }
    if (floors > 3) {
      additionalEquipment.push('نردبان آتش‌نشانی');
      additionalEquipment.push('دستگاه تنفسی اضطراری');
    }
    
    setAiPrediction({
      total: totalExtinguishers,
      distribution: distribution,
      additionalEquipment: additionalEquipment,
      riskLevel: totalExtinguishers > 15 ? 'high' : totalExtinguishers > 8 ? 'medium' : 'low',
      recommendations: [
        'قرار دادن کپسول‌ها در فواصل حداکثر ۲۰ متری',
        'استفاده از علائم ایمنی استاندارد و قابل رویت',
        'آموزش دوره‌ای پرسنل در استفاده از تجهیزات',
        'بازرسی ماهانه و ثبت در چک لیست',
        'تست هیدرواستاتیک طبق برنامه زمانی',
        buildingData.hasHazardousMaterials ? 'نصب سیستم اطفاء اتوماتیک' : null,
        buildingData.hasKitchen ? 'استفاده از کپسول فوم در آشپزخانه' : null
      ].filter(Boolean),
      confidence: 85
    });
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

        <button onClick={calculateAIPrediction} className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg hover:from-purple-700 hover:to-blue-700 font-bold flex items-center justify-center gap-2">
          <Calculator className="w-5 h-5" />
          محاسبه با هوش مصنوعی
        </button>

        {aiPrediction && (
          <div className="mt-8 space-y-6">
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200 rounded-lg p-6">
              <h3 className="text-xl font-bold mb-4">نتیجه پیش‌بینی هوشمند</h3>

              <div className="grid gap-4 md:grid-cols-3 mb-6">
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-3xl font-bold text-purple-600">{toPersianNumbers(aiPrediction.total)}</div>
                  <div className="text-sm text-gray-600 mt-1">کل کپسول مورد نیاز</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-3xl font-bold text-blue-600">
                    {aiPrediction.riskLevel === 'high' ? 'بالا' : aiPrediction.riskLevel === 'medium' ? 'متوسط' : 'پایین'}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">سطح ریسک</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-3xl font-bold text-green-600">{toPersianNumbers(aiPrediction.additionalEquipment.length)}</div>
                  <div className="text-sm text-gray-600 mt-1">تجهیزات اضافی</div>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 mb-4">
                <h4 className="font-bold mb-3">توزیع کپسول‌های پیشنهادی:</h4>
                <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
                  <div className="text-center p-3 bg-blue-50 rounded">
                    <div className="text-2xl font-bold text-blue-600">{toPersianNumbers(aiPrediction.distribution.powder)}</div>
                    <div className="text-sm text-gray-600">پودری</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded">
                    <div className="text-2xl font-bold text-green-600">{toPersianNumbers(aiPrediction.distribution.co2)}</div>
                    <div className="text-sm text-gray-600">CO₂</div>
                  </div>
                  <div className="text-center p-3 bg-yellow-50 rounded">
                    <div className="text-2xl font-bold text-yellow-600">{toPersianNumbers(aiPrediction.distribution.foam)}</div>
                    <div className="text-sm text-gray-600">فوم</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded">
                    <div className="text-2xl font-bold text-purple-600">{toPersianNumbers(aiPrediction.distribution.water)}</div>
                    <div className="text-sm text-gray-600">آبی</div>
                  </div>
                </div>
              </div>

              {aiPrediction.additionalEquipment.length > 0 && (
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
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIPrediction;

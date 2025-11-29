import React, { useState } from 'react';
import { Bot, Send, Loader } from 'lucide-react';

const Chat: React.FC = () => {
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', content: 'سلام! من دستیار هوشمند ایمنی حریق هستم. می‌توانم در مورد استانداردها، تجهیزات، ارزیابی ریسک و اقدامات ایمنی به شما کمک کنم. سوال خود را بپرسید.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  const handleChatSubmit = async () => {
    if (!chatInput.trim()) return;
    
    const userMessage = { role: 'user', content: chatInput };
    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setIsChatLoading(true);
    
    setTimeout(() => {
      let response = '';
      const input = chatInput.toLowerCase();
      
      if (input.includes('استاندارد') || input.includes('nfpa') || input.includes('iso')) {
        response = 'در مورد استانداردهای ایمنی حریق:\n\n' +
                  '🔹 NFPA 10: استاندارد آمریکایی که فاصله حداکثر ۲۳ متر تا کپسول را توصیه می‌کند\n' +
                  '🔹 ISO 3941: طبقه‌بندی آتش‌سوزی به کلاس‌های A, B, C, D, K\n' +
                  '🔹 استاندارد ملی ایران ۳۲۶۵: الزامات نصب و نگهداری کپسول‌ها\n\n' +
                  'کدام استاندارد را می‌خواهید بیشتر بدانید؟';
      } else if (input.includes('تست') || input.includes('هیدرو')) {
        response = 'تست هیدرواستاتیک (Hydrostatic Test):\n\n' +
                  '🔸 کپسول‌های پودری: هر ۱۲ سال یکبار\n' +
                  '🔸 کپسول‌های CO₂: هر ۵ سال یکبار\n' +
                  '🔸 کپسول‌های فوم و آبی: هر ۵ سال یکبار\n\n' +
                  'این تست برای بررسی مقاومت مخزن در برابر فشار انجام می‌شود و جزو الزامات NFPA 10 است.';
      } else if (input.includes('کپسول') && (input.includes('چند') || input.includes('تعداد'))) {
        response = 'برای محاسبه تعداد کپسول‌های مورد نیاز:\n\n' +
                  '📊 به بخش "پیش‌بینی هوشمند" بروید\n' +
                  '📝 اطلاعات ساختمان را وارد کنید (مساحت، نوع، طبقات)\n' +
                  '🤖 هوش مصنوعی تعداد و نوع کپسول‌ها را پیشنهاد می‌دهد\n\n' +
                  'فرمول کلی: (مساحت ÷ ۲۰۰) × ضریب نوع ساختمان';
      } else if (input.includes('شارژ') || input.includes('سرویس')) {
        response = 'دوره‌های شارژ مجدد کپسول‌ها:\n\n' +
                  '⏰ کپسول پودری: هر ۱ سال\n' +
                  '⏰ کپسول CO₂: هر ۵ سال\n' +
                  '⏰ کپسول فوم: هر ۱ سال\n' +
                  '⏰ کپسول آبی: هر ۱ سال\n\n' +
                  '✅ بازرسی ماهانه فشار و وضعیت ظاهری الزامی است';
      } else if (input.includes('ریسک') || input.includes('ارزیابی')) {
        response = 'برای ارزیابی ریسک:\n\n' +
                  '1️⃣ به بخش "ارزیابی ریسک" بروید\n' +
                  '2️⃣ یکی از ۴ مدل را انتخاب کنید (NFPA, ISO, Gretener, Dow)\n' +
                  '3️⃣ فرم را پر کنید\n' +
                  '4️⃣ هوش مصنوعی تحلیل کامل و اقدامات اصلاحی ارائه می‌دهد\n\n' +
                  'هر مدل برای صنایع خاصی مناسب‌تر است.';
      } else if (input.includes('کارخانه') || input.includes('صنعت')) {
        response = 'تجهیزات پیشنهادی برای صنایع مختلف:\n\n' +
                  '🏭 کارخانه: کپسول پودر + CO₂ + سیستم اسپرینکلر\n' +
                  '🏢 دفتر: کپسول پودر + CO₂ برای تجهیزات الکتریکی\n' +
                  '🍽️ رستوران: کپسول فوم + سیستم اطفاء آشپزخانه\n' +
                  '🏥 بیمارستان: کپسول CO₂ + اعلام حریق پیشرفته\n\n' +
                  'برای پیش‌بینی دقیق، از بخش "پیش‌بینی هوشمند" استفاده کنید.';
      } else {
        response = 'من می‌توانم در این زمینه‌ها به شما کمک کنم:\n\n' +
                  '🔥 استانداردهای ایمنی (NFPA, ISO)\n' +
                  '🧪 تست هیدرواستاتیک و سرویس\n' +
                  '📊 محاسبه تعداد کپسول‌ها\n' +
                  '⚠️ ارزیابی ریسک و اقدامات اصلاحی\n' +
                  '🏭 تجهیزات مناسب برای هر صنعت\n' +
                  '📝 مستندسازی و بازرسی\n\n' +
                  'سوال خود را واضح‌تر بپرسید تا بهتر کمک کنم.';
      }
      
      setChatMessages(prev => [...prev, { role: 'assistant', content: response }]);
      setIsChatLoading(false);
    }, 1000);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 h-[calc(100vh-200px)] flex flex-col">
      <div className="flex items-center gap-3 mb-4 pb-4 border-b">
        <Bot className="w-8 h-8 text-purple-600" />
        <div>
          <h2 className="text-xl font-bold">دستیار هوشمند ایمنی حریق</h2>
          <p className="text-sm text-gray-600">پاسخگویی به سوالات تخصصی ۲۴/۷</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto mb-4 space-y-4">
        {chatMessages.map((msg, index) => (
          <div key={index} className={'flex gap-3 ' + (msg.role === 'user' ? 'justify-end' : 'justify-start')}>
            {msg.role === 'assistant' && <Bot className="w-8 h-8 text-purple-600 flex-shrink-0" />}
            <div className={'max-w-[70%] p-4 rounded-lg whitespace-pre-line ' + (msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800')}>
              {msg.content}
            </div>
            {msg.role === 'user' && <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white flex-shrink-0">شما</div>}
          </div>
        ))}
        {isChatLoading && (
          <div className="flex gap-3">
            <Bot className="w-8 h-8 text-purple-600" />
            <div className="bg-gray-100 p-4 rounded-lg">
              <Loader className="w-5 h-5 animate-spin text-purple-600" />
            </div>
          </div>
        )}
      </div>
      
      <div className="flex gap-2">
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleChatSubmit()}
          placeholder="سوال خود را بپرسید..."
          className="flex-1 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <button onClick={handleChatSubmit} disabled={isChatLoading || !chatInput.trim()} className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed">
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default Chat;

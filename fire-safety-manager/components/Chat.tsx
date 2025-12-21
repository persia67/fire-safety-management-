
import React, { useState, useRef } from 'react';
import { Bot, Send, Loader } from 'lucide-react';
import { GoogleGenAI, Chat as GeminiChat } from "@google/genai";

const Chat: React.FC = () => {
  const [chatMessages, setChatMessages] = useState<{role: 'assistant' | 'user', content: string}[]>([
    { role: 'assistant', content: 'سلام! من دستیار هوشمند ایمنی حریق هستم. می‌توانم در مورد استانداردها، تجهیزات، ارزیابی ریسک و اقدامات ایمنی به شما کمک کنم. سوال خود را بپرسید.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  
  // Ref to hold the chat session instance
  const chatSessionRef = useRef<GeminiChat | null>(null);

  const getChatSession = () => {
    if (!chatSessionRef.current) {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      chatSessionRef.current = ai.chats.create({
        // Using gemini-3-flash-preview for basic text and Q&A tasks
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction: 'You are a highly knowledgeable Fire Safety Assistant designed for the "Fire Safety Manager" application. You speak fluent Persian (Farsi). You are an expert in fire safety standards like NFPA 10, ISO 3941, and local Iranian safety regulations. Your goal is to help users maintain fire extinguishers, assess building risks, and ensure safety compliance. Keep your answers professional, helpful, and concise. Do not hallucinate safety advice; if you are unsure, suggest consulting a human expert.',
        },
      });
    }
    return chatSessionRef.current;
  };

  const handleChatSubmit = async () => {
    if (!chatInput.trim()) return;
    
    const userMessage = { role: 'user' as const, content: chatInput };
    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setIsChatLoading(true);
    
    try {
      const chat = getChatSession();
      const result = await chat.sendMessage({ message: userMessage.content });
      // Extract text directly from property as per the latest SDK
      const responseText = result.text || 'بدون پاسخ';
      
      setChatMessages(prev => [...prev, { role: 'assistant', content: responseText }]);
    } catch (error) {
      console.error("Gemini Error:", error);
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'متاسفانه خطایی در ارتباط با سرور هوش مصنوعی رخ داد. لطفا اتصال اینترنت خود را بررسی کنید یا کلید API را چک کنید.' }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 h-[calc(100vh-200px)] flex flex-col">
      <div className="flex items-center gap-3 mb-4 pb-4 border-b">
        <Bot className="w-8 h-8 text-purple-600" />
        <div>
          <h2 className="text-xl font-bold">دستیار هوشمند ایمنی حریق (Gemini)</h2>
          <p className="text-sm text-gray-600">پاسخگویی به سوالات تخصصی با هوش مصنوعی</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto mb-4 space-y-4">
        {chatMessages.map((msg, index) => (
          <div key={index} className={'flex gap-3 ' + (msg.role === 'user' ? 'justify-end' : 'justify-start')}>
            {msg.role === 'assistant' && <Bot className="w-8 h-8 text-purple-600 flex-shrink-0" />}
            <div className={'max-w-[85%] p-4 rounded-lg whitespace-pre-line ' + (msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800')}>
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

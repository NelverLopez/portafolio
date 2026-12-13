import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Loader2, User, Bot } from 'lucide-react';
import { sendMessageToN8N, ChatMessage } from '../services/chatService';

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: '¡Hola! Soy el asistente virtual de Nelver. ¿En qué puedo ayudarte hoy?' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(scrollToBottom, 100); // Small delay to allow render
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMsg: ChatMessage = { role: 'user', content: inputValue };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Send the user message and history to n8n
      const responseText = await sendMessageToN8N(inputValue, messages);

      const botMsg: ChatMessage = { role: 'assistant', content: responseText };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      const errorMsg: ChatMessage = { role: 'assistant', content: 'Error de conexión.' };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 flex flex-col items-end pointer-events-none">

      {/* Chat Window */}
      <div
        className={`
          pointer-events-auto
          mb-4 bg-[#fffef0] rounded-lg shadow-2xl border-2 border-stone-200 
          transform transition-all duration-300 origin-bottom-right overflow-hidden flex flex-col
          w-[calc(100vw-2rem)] sm:w-96
          ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-90 opacity-0 translate-y-8 h-0'}
        `}
        style={{ maxHeight: '500px', height: '500px' }}
      >
        {/* Header */}
        <div className="bg-red-600 p-3 border-b border-red-700 flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white handwritten text-lg">Chat con Nelver AI</span>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-white hover:text-stone-200 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[url('https://www.transparenttextures.com/patterns/notebook.png')]">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`
                  max-w-[85%] p-3 rounded-lg text-sm shadow-sm relative break-words
                  ${msg.role === 'user'
                    ? 'bg-blue-700 text-white rounded-br-none'
                    : 'bg-white text-stone-800 border border-stone-200 rounded-bl-none font-[\'Comic_Neue\']'}
                `}
              >
                <p>{msg.content}</p>
                {/* Little tail for speech bubble */}
                <div
                  className={`absolute bottom-0 w-2 h-2 
                     ${msg.role === 'user' ? '-right-1 bg-blue-700' : '-left-1 bg-white border-l border-b border-stone-200'}
                     transform rotate-45
                   `}
                ></div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-stone-100 p-2 rounded-lg rounded-bl-none border border-stone-200 flex items-center gap-2">
                <Loader2 size={16} className="animate-spin text-stone-500" />
                <span className="text-xs text-stone-500 italic">Escribiendo...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 bg-white border-t border-stone-200">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Escribe un mensaje..."
              className="flex-1 bg-stone-100 border-none rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !inputValue.trim()}
              className="bg-red-600 text-white p-2 rounded-md hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              <Send size={18} />
            </button>
          </div>
          <div className="text-[10px] text-center text-stone-400 mt-1">

          </div>
        </div>
      </div>

      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          pointer-events-auto
          w-12 h-12 md:w-14 md:h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-300
          ${isOpen ? 'bg-stone-600 rotate-90' : 'bg-red-600 hover:bg-red-700 hover:-translate-y-1'}
        `}
      >
        {isOpen ? <X size={20} className="text-white md:w-6 md:h-6" /> : <MessageCircle size={24} className="text-white md:w-7 md:h-7" />}
      </button>
    </div>
  );
};

export default ChatWidget;
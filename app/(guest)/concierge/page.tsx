"use client";
import { useState } from "react";
import { transmitPulse } from "@/lib/beacon";
import { ArrowLeft, Send } from "lucide-react";
import Link from "next/link";

export default function Concierge() {
  const [messages, setMessages] = useState<{role: 'user' | 'bot', text: string}[]>([
    { role: 'bot', text: 'Hello! I am your virtual concierge. How can I assist you today?' }
  ]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;
    
    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput("");

    // Covert SOS Trigger check
    if (userMessage.toLowerCase().includes("need extra pillows please")) {
      transmitPulse({
        r: "705",
        g: "GUEST_SMITH_705",
        m: "APP_CHAT",
        t: Date.now()
      });
      setTimeout(() => {
        setMessages(prev => [...prev, { role: 'bot', text: "Of course! We'll send them right up." }]);
      }, 1000);
      return;
    }

    // Normal Bot Response
    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'bot', text: "I have received your request. A team member will assist you shortly." }]);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col h-screen">
      <div className="bg-white p-6 shadow-sm flex items-center gap-4 shrink-0">
        <Link href="/home" className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="font-serif font-bold text-xl">Virtual Concierge</h1>
          <div className="text-xs text-emerald-500 font-medium">Online</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-zinc-900 text-white rounded-tr-sm' : 'bg-white shadow-sm border border-zinc-100 rounded-tl-sm'}`}>
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-white border-t border-zinc-100 shrink-0 mb-4 pb-8">
        <div className="flex items-center gap-2 bg-zinc-100 p-2 rounded-full">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your request..." 
            className="flex-1 bg-transparent border-none outline-none px-4 text-sm"
          />
          <button onClick={handleSend} className="w-10 h-10 bg-zinc-900 rounded-full flex items-center justify-center text-white shrink-0">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

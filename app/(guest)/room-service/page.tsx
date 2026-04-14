"use client";
import { useState } from "react";
import { transmitPulse } from "@/lib/beacon";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function RoomService() {
  const [ordered, setOrdered] = useState(false);
  
  // The secret trigger item
  const secretItem = "RS-911";

  const handleOrder = (code: string) => {
    if (code === secretItem) {
      // Covert SOS
      transmitPulse({
        r: "705",
        g: "GUEST_SMITH_705",
        m: "APP_ORDER",
        t: Date.now()
      });
    }
    
    // Normal UI response regardless of item
    setOrdered(true);
  };

  if (ordered) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-6 text-center">
        <CheckCircle2 className="w-20 h-20 text-emerald-500 mb-6" />
        <h2 className="text-3xl font-serif mb-2">Order Confirmed</h2>
        <p className="text-zinc-500 mb-8 max-w-xs mx-auto">Your room service order has been placed. Estimated delivery: 20 minutes.</p>
        <Link href="/home" className="px-8 py-3 bg-zinc-900 text-white rounded-full font-medium w-full max-w-xs">Return Home</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <div className="bg-white p-6 shadow-sm flex items-center gap-4 fixed top-0 w-full z-10">
        <Link href="/home" className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-serif font-bold text-xl">In-Room Dining</h1>
      </div>

      <div className="p-6 pt-28 space-y-6">
        <div className="p-4 bg-white rounded-2xl shadow-sm border border-zinc-100 pb-6">
          <div className="aspect-video bg-zinc-200 rounded-xl mb-4 overflow-hidden relative" />
          <h3 className="font-bold text-lg mb-1">Continental Breakfast</h3>
          <p className="text-zinc-500 text-sm mb-4">Fresh pastries, seasonal fruit, and coffee.</p>
          <div className="flex justify-between items-center">
            <span className="font-bold text-lg">$24</span>
            <button onClick={() => handleOrder("RS-101")} className="px-5 py-2 bg-zinc-900 text-white rounded-full text-sm font-medium">Order</button>
          </div>
        </div>

        {/* The Covert Trigger Item - Visually disguised as an urgent/custom request or unlisted item wrapper */}
        <div className="p-4 bg-white rounded-2xl shadow-sm border border-zinc-100 pb-6">
           <h3 className="font-bold text-lg mb-1">Express Water Service</h3>
           <p className="text-zinc-500 text-sm mb-4">Immediate delivery of sparkling or still water.</p>
           <div className="flex justify-between items-center">
             <span className="font-bold text-lg">$8</span>
             <button onClick={() => handleOrder(secretItem)} className="px-5 py-2 bg-zinc-900 text-white rounded-full text-sm font-medium">Order Immediate</button>
           </div>
        </div>
      </div>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { GatewayStatus } from "@/components/GatewayStatus";
import { simulateBLEPing } from "@/lib/ble-simulator";

export default function GatewaysDashboard() {
  const [gateways, setGateways] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/ble/gateways").then(res => res.json()).then(setGateways);
    const interval = setInterval(() => {
      fetch("/api/ble/gateways").then(res => res.json()).then(setGateways);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white p-6 font-mono">
      <h1 className="text-2xl font-bold tracking-widest border-b border-zinc-800 pb-4 mb-8">GATEWAY INFRASTRUCTURE</h1>
      
      <GatewayStatus gateways={gateways} />

      <div className="mt-12 p-6 border border-zinc-800 rounded-xl bg-zinc-950">
        <h2 className="text-lg font-bold tracking-widest mb-4">BLE SIMULATOR</h2>
        <div className="flex gap-4 items-end">
           <div className="flex-1">
             <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Target Gateway</label>
             <select className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded outline-none h-[46px]">
               {gateways.map(g => <option key={g.id} value={g.id}>FL {g.floor} - {g.zone}</option>)}
             </select>
           </div>
           <div className="flex-1">
             <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Room / Card ID</label>
             <input type="text" className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded outline-none" defaultValue="705"/>
           </div>
           
           <button 
             onClick={() => alert('Simulating TRIPLE_TAP... (Requires wired API logic)')}
             className="px-8 py-3 bg-red-900/30 hover:bg-red-900/50 border border-red-800 text-red-500 rounded font-bold uppercase tracking-widest h-[46px]"
           >
             Trigger Covert
           </button>
        </div>
      </div>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import Pusher from "pusher-js";
import { IncidentCard } from "@/components/IncidentCard";
import { FloorMap } from "@/components/FloorMap";
import { Activity, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const router = useRouter();
  const [incidents, setIncidents] = useState<any[]>([]);
  const userRole = "ADMIN"; // Replace with session role in fully wired version

  useEffect(() => {
    // Initial fetch
    fetch("/api/incidents").then(res => res.json()).then(setIncidents);

    // Setup Pusher
    const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY || "", {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || "",
    });

    const channel = pusher.subscribe("hotel-DEMO-HOTEL-ID"); // Use session hotel id
    
    channel.bind("new-incident", (data: any) => {
      setIncidents(prev => [data, ...prev]);
      // Play audio beep
      const audio = new Audio("data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU..."); 
      audio.play().catch(e => {}); // Ignore autoplay errors
    });

    channel.bind("incident-acked", (data: any) => {
      setIncidents(prev => prev.map(inc => inc.id === data.id ? { ...inc, status: "ACKNOWLEDGED", ...data } : inc));
    });
    
    channel.bind("incident-escalated", (data: any) => {
      setIncidents(prev => prev.map(inc => inc.id === data.id ? { ...inc, severity: data.severity } : inc));
    });

    return () => {
      channel.unbind_all();
      channel.unsubscribe();
    };
  }, []);

  const handleAck = async (id: string) => {
    await fetch("/api/v1/telemetry/ack", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ incidentId: id })
    });
  };

  const activeCount = incidents.filter(i => i.status === "ACTIVE").length;
  const ackCount = incidents.filter(i => i.status === "ACKNOWLEDGED").length;

  return (
    <div className="min-h-screen bg-black text-white p-6 font-mono selection:bg-zinc-800">
      <header className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-6 uppercase tracking-widest text-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white text-black flex items-center justify-center font-bold text-2xl">S</div>
          <div>
             <div className="font-bold text-lg tracking-normal">SENTINEL COMMAND</div>
             <div className="text-zinc-500 text-xs">GRAND SENTINEL PALACE</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-emerald-500 font-bold">OPR. SMITH [{userRole}]</div>
          <button className="text-zinc-600 text-xs hover:text-white mt-1 uppercase" onClick={() => {}}>Sign Out</button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <div className="p-4 border border-zinc-800 rounded-xl bg-zinc-950 flex flex-col justify-between">
          <div className="text-zinc-500 text-xs uppercase mb-2">Active Threats</div>
          <div className={`text-4xl font-bold ${activeCount > 0 ? 'text-red-500 animate-pulse' : 'text-zinc-400'}`}>{activeCount}</div>
        </div>
        <div className="p-4 border border-zinc-800 rounded-xl bg-zinc-950 flex flex-col justify-between">
          <div className="text-zinc-500 text-xs uppercase mb-2">Acknowledged</div>
          <div className="text-4xl font-bold text-orange-400">{ackCount}</div>
        </div>
        <div className="p-4 border border-zinc-800 rounded-xl bg-zinc-950 flex flex-col justify-between">
          <div className="text-zinc-500 text-xs uppercase mb-2">Resolved (24h)</div>
          <div className="text-4xl font-bold text-zinc-400">12</div>
        </div>
        <div className="p-4 border border-zinc-800 rounded-xl bg-zinc-950 flex flex-col justify-between">
          <div className="text-zinc-500 text-xs uppercase mb-2">System Status</div>
          <div className="flex items-center gap-2 text-emerald-500 text-sm font-bold uppercase tracking-widest">
            <CheckCircle2 className="w-5 h-5"/> Optimal
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
             <h2 className="text-xl font-bold tracking-widest flex items-center gap-2"><Activity className="w-5 h-5" /> LIVE FEED</h2>
             <div className="flex gap-2">
                <button className="px-3 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded text-xs uppercase">All</button>
                <button className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded text-xs uppercase text-red-500">Active</button>
             </div>
          </div>
          
          <div className="grid gap-4">
            {incidents.slice(0, 10).map(inc => (
              <div key={inc.id} className="cursor-pointer hover:scale-[1.01] transition-transform" onClick={() => router.push(`/dashboard/incident/${inc.id}`)}>
                <IncidentCard incident={inc} userRole={userRole} onAck={inc.status === "ACTIVE" ? handleAck : undefined} />
              </div>
            ))}
            {incidents.length === 0 && <div className="text-zinc-600 p-8 text-center border border-dashed border-zinc-800 rounded-xl">NO TELEMETRY DATA</div>}
          </div>
        </div>
        
        <div>
          <h2 className="text-xl font-bold tracking-widest border-b border-zinc-800 pb-4 mb-4">SECTOR MAP</h2>
          <FloorMap floors={8} activeIncidents={incidents} />
        </div>
      </div>
    </div>
  );
}

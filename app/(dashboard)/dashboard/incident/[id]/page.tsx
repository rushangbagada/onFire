"use client";
import { useEffect, useState } from "react";
import { EscalationTimer } from "@/components/EscalationTimer";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default function IncidentDetail({ params }: { params: { id: string } }) {
  // Mock data for UI without fetching individual API (which isn't implemented separately in instructions)
  // In production, fetch specific incident by ID
  const incident = {
    id: params.id,
    floor: 7,
    zone: "A",
    status: "ACTIVE",
    severity: "HIGH",
    triggerMethod: "APP_ORDER",
    guestId: "GUEST_SMITH_705",
    roomNumber: "705",
    createdAt: new Date().toISOString(),
    ackAt: null as string | null
  };

  const userRole = "ADMIN";

  return (
    <div className="min-h-screen bg-black text-white p-6 font-mono">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/dashboard" className="p-2 bg-zinc-900 border border-zinc-800 rounded hover:bg-zinc-800">
           <ArrowLeft className="w-5 h-5"/>
        </Link>
        <h1 className="text-2xl font-bold tracking-widest text-red-500 flex items-center gap-2">
          <ShieldAlert className="w-6 h-6"/> INCIDENT {incident.id.slice(-8).toUpperCase()}
        </h1>
        {incident.status === 'ACTIVE' && <EscalationTimer createdAt={incident.createdAt} ackAt={incident.ackAt} />}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="p-6 border border-zinc-800 bg-zinc-950 rounded-xl space-y-4">
             <h2 className="text-sm font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800 pb-2">Telemetry Data</h2>
             <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-zinc-600 uppercase mb-1">Trigger Method</div>
                  <div className="font-bold text-lg">{incident.triggerMethod}</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-600 uppercase mb-1">Location</div>
                  <div className="font-bold text-lg">FL {incident.floor} - ZN {incident.zone} (RM {incident.roomNumber})</div>
                </div>
                {userRole === "ADMIN" || userRole === "MANAGER" ? (
                  <div className="col-span-2">
                    <div className="text-xs text-zinc-600 uppercase mb-1">Target Identity</div>
                    <div className="font-bold text-lg text-emerald-500">{incident.guestId}</div>
                  </div>
                ) : (
                  <div className="col-span-2">
                    <div className="text-xs text-zinc-600 uppercase mb-1">Target Identity</div>
                    <div className="font-bold text-lg text-zinc-500 blur-sm select-none">REDACTED</div>
                  </div>
                )}
             </div>
          </div>

          <div className="flex gap-4">
             <button className="flex-1 py-3 bg-red-900/50 hover:bg-red-800 border border-red-800 rounded-xl font-bold tracking-widest">
                ACKNOWLEDGE
             </button>
             <button className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 rounded-xl font-bold tracking-widest">
                CANCEL FALSE ALARM
             </button>
          </div>
        </div>

        <div className="p-6 border border-zinc-800 bg-zinc-950 rounded-xl flex flex-col h-full">
           <h2 className="text-sm font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800 pb-2 mb-4">Event Timeline</h2>
           <div className="flex-1 relative border-l border-zinc-800 ml-4 space-y-8 pb-8">
              <div className="relative">
                 <div className="absolute -left-[21px] w-10 h-10 bg-black border-2 border-red-500 rounded-full flex items-center justify-center">O</div>
                 <div className="ml-8 pt-2">
                    <div className="text-xs text-zinc-500 mb-1">{format(new Date(incident.createdAt), "HH:mm:ss.SSS")}</div>
                    <div className="font-bold text-lg text-red-500">PAYLOAD RECEIVED</div>
                    <div className="text-sm text-zinc-400">Trigger method verified. Evidence vault locked.</div>
                 </div>
              </div>
           </div>
           
           {(userRole === "ADMIN") ? (
             <Link href={`/dashboard/evidence/${incident.id}`} className="mt-4 block text-center py-4 border border-zinc-800 bg-black rounded text-zinc-400 hover:text-white uppercase text-xs tracking-widest">
               OPEN EVIDENCE VAULT
             </Link>
           ) : (
             <div className="mt-4 text-center py-4 border border-zinc-800 bg-zinc-900 rounded text-zinc-600 uppercase text-xs tracking-widest">
               EVIDENCE VAULT LOCKED - ADMIN ONLY
             </div>
           )}
        </div>
      </div>
    </div>
  );
}

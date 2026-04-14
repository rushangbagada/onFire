"use client";
import { Activity } from "lucide-react";

interface Gateway {
  id: string;
  floor: number;
  zone: string;
  status: string;
  lastPingAt: string;
}

export function GatewayStatus({ gateways }: { gateways: Gateway[] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {gateways.map(gw => {
        const isOnline = gw.status === "ONLINE";
        const pingDate = new Date(gw.lastPingAt);
        // Simple mock check
        const isStale = (Date.now() - pingDate.getTime()) > 5 * 60 * 1000;

        return (
          <div key={gw.id} className="p-4 border border-zinc-800 bg-zinc-900/30 rounded-xl flex items-center justify-between">
            <div>
              <div className="text-xs text-zinc-500 uppercase tracking-widest mb-1">Floor {gw.floor} • Zone {gw.zone}</div>
              <div className="font-mono text-sm text-zinc-300">{gw.id.substring(0, 12)}</div>
            </div>
            <div className={`flex items-center gap-2 px-2 py-1 rounded text-xs font-bold uppercase tracking-widest
              ${isOnline && !isStale ? 'text-emerald-500 bg-emerald-500/10' : 'text-red-500 bg-red-500/10'}`}>
              <Activity className="w-3 h-3" />
              {isOnline && !isStale ? "ON" : "ERR"}
            </div>
          </div>
        );
      })}
    </div>
  );
}

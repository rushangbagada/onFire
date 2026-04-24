"use client";
import { useEffect, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { Shield, AlertTriangle, AlertCircle, AlertOctagon } from "lucide-react";

interface Incident {
  id: string;
  floor: number;
  zone: string;
  status: string;
  severity: string;
  triggerMethod: string;
  createdAt: string;
  guestId?: string | null;
  type?: string; 
}

export function IncidentCard({ incident, userRole, onAck }: { incident: Incident, userRole: string, onAck?: (id: string) => void }) {
  const [elapsed, setElapsed] = useState("");

  useEffect(() => {
    const update = () => {
      setElapsed(formatDistanceToNowStrict(new Date(incident.createdAt)));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [incident.createdAt]);

  const severityColors: Record<string, string> = {
    LOW: "bg-blue-900/40 text-blue-400 border-blue-800",
    MEDIUM: "bg-yellow-900/40 text-yellow-400 border-yellow-800",
    HIGH: "bg-orange-900/40 text-orange-400 border-orange-800",
    CRITICAL: "bg-red-900/40 text-red-500 border-red-800 animate-pulse",
  };

  const getIcon = (sev: string) => {
    switch (sev) {
      case "CRITICAL": return <AlertOctagon className="w-5 h-5 mr-2" />;
      case "HIGH": return <AlertCircle className="w-5 h-5 mr-2" />;
      case "MEDIUM": return <AlertTriangle className="w-5 h-5 mr-2" />;
      default: return <Shield className="w-5 h-5 mr-2" />;
    }
  };

  return (
    <div className={`p-4 rounded-xl border bg-black/40 backdrop-blur-md flex flex-col gap-3 ${severityColors[incident.severity]}`}>
      <div className="flex justify-between items-start">
        <div className="flex items-center">
          {getIcon(incident.severity)}
          <h3 className="font-bold text-lg tracking-wider">
            FLOOR {incident.floor} - ZONE {incident.zone}
          </h3>
        </div>
        <div className="text-right">
          <span className="font-mono text-xl font-bold">{elapsed}</span>
          <div className="text-xs uppercase opacity-70">Elapsed</div>
        </div>
      </div>
      
      <div className="flex flex-wrap gap-2 text-xs uppercase font-medium">
        <span className="px-2 py-1 bg-black/50 rounded-md border border-white/10">TRG: {incident.triggerMethod}</span>
        <span className="px-2 py-1 bg-black/50 rounded-md border border-white/10">STS: {incident.status}</span>
        {incident.type && (
          <span className="px-2 py-1 bg-red-500/20 text-red-100 rounded-md border border-red-500/30 font-bold">TYPE: {incident.type.toUpperCase()}</span>
        )}
        {(userRole === "MANAGER" || userRole === "ADMIN") && incident.guestId && (
          <span className="px-2 py-1 bg-white/10 rounded-md border border-white/20 text-white">ID: {incident.guestId}</span>
        )}
      </div>

      {incident.status === "ACTIVE" && onAck && (
        <button 
          onClick={() => onAck(incident.id)}
          className="mt-2 w-full py-2 bg-white/10 hover:bg-white/20 transition-colors border border-white/20 rounded-md font-bold tracking-widest text-sm"
        >
          ACKNOWLEDGE
        </button>
      )}
    </div>
  );
}

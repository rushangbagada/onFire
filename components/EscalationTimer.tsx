"use client";
import { useEffect, useState } from "react";

export function EscalationTimer({ createdAt, ackAt }: { createdAt: string; ackAt: string | null }) {
  const [countdown, setCountdown] = useState<string | null>(null);
  const [warning, setWarning] = useState(false);

  useEffect(() => {
    if (ackAt) {
      setCountdown(null);
      return;
    }

    const start = new Date(createdAt).getTime();
    const target = start + 3 * 60 * 1000; // 3 min to first big escalation (SMS)

    const interval = setInterval(() => {
      const now = Date.now();
      const diff = target - now;

      if (diff <= 0) {
        setCountdown("ESCALATED");
        setWarning(true);
      } else {
        const m = Math.floor((diff / 1000 / 60) % 60);
        const s = Math.floor((diff / 1000) % 60);
        setCountdown(`Escalating in ${m}:${s.toString().padStart(2, '0')}`);
        setWarning(diff < 60000); // red under 60s
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [createdAt, ackAt]);

  if (!countdown) return null;

  return (
    <div className={`px-3 py-1 rounded text-xs font-bold uppercase tracking-widest border ${warning ? 'bg-red-900/50 text-red-400 border-red-800 animate-pulse' : 'bg-orange-900/30 text-orange-400 border-orange-800'}`}>
      {countdown}
    </div>
  );
}

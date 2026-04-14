"use client";
import { useEffect, useState } from "react";
import { AuditTable } from "@/components/AuditTable";

export default function AuditDashboard() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    // Mock data for demo since audit fetch route isn't explicitly defined in prompt, 
    // but the table is required.
    const mockLogs = Array.from({length: 45}).map((_, i) => ({
      createdAt: new Date(Date.now() - i * 3600000).toISOString(),
      actorName: i % 3 === 0 ? "OPR. SMITH" : i % 5 === 0 ? "SYS_AUTOMATIC" : "MGR. DAVIS",
      action: i % 5 === 0 ? "ESCALATE_CRITICAL" : i % 2 === 0 ? "ACK_INCIDENT" : "VIEW_EVIDENCE",
      targetType: "Incident",
      targetId: `cuid_mock_${Math.floor(Math.random()*10000)}`
    }));
    setLogs(mockLogs as any);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white p-6 font-mono">
       <h1 className="text-2xl font-bold tracking-widest border-b border-zinc-800 pb-4 mb-8">AUDIT LOGS</h1>
       <AuditTable logs={logs} />
    </div>
  )
}

"use client";
import { useState } from "react";
import { format } from "date-fns";

export function AuditTable({ logs }: { logs: any[] }) {
  const [page, setPage] = useState(0);
  const itemsPerPage = 20;

  const displayed = logs.slice(page * itemsPerPage, (page + 1) * itemsPerPage);

  return (
    <div className="w-full">
      <div className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950">
        <table className="w-full text-left text-sm text-zinc-400">
          <thead className="bg-zinc-900 text-xs uppercase tracking-widest text-zinc-500 border-b border-zinc-800">
            <tr>
              <th className="px-6 py-4 font-medium">Timestamp</th>
              <th className="px-6 py-4 font-medium">Actor</th>
              <th className="px-6 py-4 font-medium">Action</th>
              <th className="px-6 py-4 font-medium">Target</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50">
            {displayed.map((log, i) => (
              <tr key={i} className="hover:bg-zinc-900/50 transition-colors">
                <td className="px-6 py-4 font-mono text-xs">{format(new Date(log.createdAt), "yyyy-MM-dd HH:mm:ss")}</td>
                <td className="px-6 py-4 font-medium text-zinc-300">{log.actorName || "SYSTEM"}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-zinc-800 rounded text-xs">{log.action}</span>
                </td>
                <td className="px-6 py-4 font-mono text-xs text-zinc-500">
                  {log.targetType} <span className="text-zinc-600">[{log.targetId?.slice(-6) || "N/A"}]</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex justify-between items-center text-sm text-zinc-500">
        <div>Showing {page * itemsPerPage + 1} to {Math.min((page + 1) * itemsPerPage, logs.length)} of {logs.length}</div>
        <div className="flex gap-2">
          <button 
            disabled={page === 0}
            onClick={() => setPage(p => p - 1)} 
            className="px-4 py-2 rounded bg-zinc-900 disabled:opacity-50 hover:bg-zinc-800"
          >Prev</button>
          <button 
            disabled={(page + 1) * itemsPerPage >= logs.length}
            onClick={() => setPage(p => p + 1)} 
            className="px-4 py-2 rounded bg-zinc-900 disabled:opacity-50 hover:bg-zinc-800"
          >Next</button>
        </div>
      </div>
    </div>
  );
}

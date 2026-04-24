import { VideoAnalyzer } from "@/components/VideoAnalyzer";
import { Search, History, Database } from "lucide-react";

export default function AIAnalysisPage() {
  return (
    <div className="min-h-screen bg-black text-white p-6 font-mono">
      <header className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-6 uppercase tracking-widest text-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white text-black flex items-center justify-center font-bold text-2xl">S</div>
          <div>
             <div className="font-bold text-lg tracking-normal">SENTINEL INTELLIGENCE</div>
             <div className="text-zinc-500 text-xs">AI SURVEILLANCE & EVIDENCE AUDIT</div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar Info */}
        <div className="lg:col-span-3 space-y-6">
          <div className="p-4 border border-zinc-800 rounded-xl bg-zinc-950">
            <h3 className="text-red-500 text-xs font-bold uppercase mb-4 flex items-center gap-2">
              <Database className="w-4 h-4" /> Neural Logs
            </h3>
            <div className="space-y-3 text-[10px] text-zinc-500 uppercase tracking-tighter italic">
              <p>[17:22:11] Uplink established with HF-ENDPOINT</p>
              <p>[17:22:45] VideoMAE-V2 Weights Synced</p>
              <p>[17:24:01] Waiting for telemetry packet...</p>
            </div>
          </div>

          <div className="p-4 border border-zinc-800 rounded-xl bg-zinc-900/50">
            <h3 className="text-zinc-400 text-xs font-bold uppercase mb-4 flex items-center gap-2">
              <History className="w-4 h-4" /> RECENT AUDITS
            </h3>
            <div className="text-[10px] text-zinc-600 space-y-2 uppercase">
              <div className="flex justify-between border-b border-zinc-800 pb-2">
                <span>report_992.mp4</span>
                <span className="text-emerald-500">Normal</span>
              </div>
              <div className="flex justify-between border-b border-zinc-800 pb-2">
                <span>cam_04_int.avi</span>
                <span className="text-red-500">Abuse</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Analyzer Area */}
        <div className="lg:col-span-9">
          <div className="mb-8 p-6 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between">
            <div>
               <h1 className="text-2xl font-bold tracking-[0.2em] uppercase mb-1">Deep Signal Scan</h1>
               <p className="text-zinc-500 text-xs">Upload surveillance footage for real-time criminal activity classification via VideoMAE neural network.</p>
            </div>
            <Search className="w-8 h-8 text-zinc-800" />
          </div>

          <VideoAnalyzer />
        </div>
      </div>
    </div>
  );
}

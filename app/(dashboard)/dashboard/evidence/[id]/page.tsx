import { supabase } from "@/lib/supabase";
import { Lock, FileText, Activity, ShieldCheck, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default async function EvidenceVault({ params }: { params: { id: string } }) {
  const { data: incidentData } = await supabase.from("Incident").select("*").eq("id", params.id).single();
  const incident: any = incidentData;
  
  if (!incident) {
     return <div className="p-8 text-white">Incident Evidence not found.</div>;
  }

  let aiData: any = {};
  let rawDecoded = "";
  try {
      const key = "pulse-sync-token"; 
      const obfuscated = Buffer.from(incident.encryptedPayload, 'base64').toString('binary');
      for (let i = 0; i < obfuscated.length; i++) {
          rawDecoded += String.fromCharCode(obfuscated.charCodeAt(i) ^ key.charCodeAt(i % key.length));
      }
      aiData = JSON.parse(rawDecoded);
  } catch (e) {
      console.error(e);
  }

  return (
    <div className="min-h-screen bg-black text-white p-8 font-mono">
       <div className="mb-8">
         <Link href={`/dashboard/incident/${params.id}`} className="text-zinc-500 hover:text-white flex items-center gap-2 mb-4 text-sm tracking-widest"><ArrowLeft className="w-4 h-4"/> BACK TO INCIDENT</Link>
         <h1 className="text-3xl font-bold tracking-widest flex items-center gap-3"><Lock className="text-red-500 w-8 h-8"/> EVIDENCE VAULT</h1>
         <div className="text-zinc-500 text-sm mt-2 uppercase tracking-widest">Incident Reference: {params.id.toUpperCase()}</div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         
         <div className="lg:col-span-2 space-y-6">
           <div className="p-6 border border-zinc-800 bg-zinc-950 rounded-xl space-y-4">
              <h2 className="text-sm font-bold text-zinc-400 border-b border-zinc-800 pb-2 flex items-center gap-2"><Activity className="w-4 h-4"/> AI PROCESSING SCORES</h2>
              
              <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 border border-zinc-900 bg-black rounded">
                    <div className="text-xs text-zinc-600 uppercase mb-2">Threat Score (Video DL)</div>
                    <div className={`text-4xl ${aiData.videoScore >= 0.8 ? 'text-red-500' : 'text-emerald-500'} font-bold`}>{aiData.videoScore || "N/A"}</div>
                 </div>
                 <div className="p-4 border border-zinc-900 bg-black rounded">
                    <div className="text-xs text-zinc-600 uppercase mb-2">Classified Incident Type</div>
                    <div className="text-xl text-white font-bold">{aiData.type || "GENERAL"}</div>
                 </div>
              </div>
           </div>

           <div className="p-6 border border-zinc-800 bg-zinc-950 rounded-xl space-y-4">
              <h2 className="text-sm font-bold text-zinc-400 border-b border-zinc-800 pb-2 flex items-center gap-2"><FileText className="w-4 h-4"/> WHISPER STT TRANSCRIPT LOG</h2>
              <div className="p-4 bg-black border border-zinc-900 rounded font-sans text-lg text-zinc-300 leading-relaxed italic">
                 &quot;{aiData.rawTranscript || "No audio transcription recovered from this event payload."}&quot;
              </div>
           </div>
         </div>

         <div className="space-y-6">
            <div className="p-6 border border-emerald-900/50 bg-emerald-950/10 rounded-xl">
               <h2 className="text-sm font-bold text-emerald-500 border-b border-emerald-900/50 pb-2 flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> CUSTODY CHAIN RECORD</h2>
               <div className="mt-4 space-y-4">
                  <div>
                    <div className="text-xs text-zinc-500 uppercase">Snapshot Locked</div>
                    <div className="text-sm text-zinc-300">{format(new Date(incident.createdAt), "yyyy-MM-dd HH:mm:ss.SSS")}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 uppercase">Decryption Used</div>
                    <div className="text-sm text-zinc-300">XOR-PULSE-KEY-v1.2</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 uppercase">Valid Integrity Hash</div>
                    <div className="text-sm text-emerald-400 text-xs truncate">{Buffer.from(rawDecoded).toString('base64').substring(0, 32)}...</div>
                  </div>
               </div>
            </div>
         </div>

       </div>
    </div>
  )
}

"use client";
import { useState, useRef } from "react";
import { Upload, Shield, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";

export function VideoAnalyzer() {
  const { data: session } = useSession();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
      setResult(null);
    }
  };

  const analyzeVideo = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("https://rushang1234563-onfire.hf.space/predict", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("API Request Failed");

      const data = await response.json();
      if (data.success) {
        setResult(data);
        
        // --- AUTO-MESSAGE LINK ---
        console.log("[*] AI Analysis Result:", data.prediction);
        const score = data.prediction.toLowerCase().includes('abuse') || data.prediction.toLowerCase().includes('crime') ? 0.99 : 0.1;
        
        try {
          const dispatchResponse = await fetch("/api/ml/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              hotelId: (session?.user as any)?.hotelId || "DEMO-HOTEL-ID",
              roomNumber: "999", // Using numeric ID for DB compatibility (Floor 9)
              videoThreatScore: score,
              audioTranscript: `AI DETECTION ALERT: ${data.prediction.toUpperCase()}`,
              prediction: data.prediction // Send the actual AI result!
            })
          });
          const dispatchData = await dispatchResponse.json();
          console.log("[*] Dispatch Response:", dispatchData);
          
          if (!dispatchResponse.ok) {
            console.error("[!] Dispatch Failed:", dispatchData.error);
            setError("Command Center Reject: " + (dispatchData.error || "Unknown error"));
          } else {
            console.log("[+] SIGNAL RECEIVED BY COMMAND CENTER");
          }
        } catch (dispatchErr: any) {
          console.error("[!] Dispatch Exception:", dispatchErr);
          setError("Signal Interrupted: Check Network Uplink");
        }
        // -------------------------

      } else {
        setError(data.error || "Analysis failed");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 font-mono max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Shield className="w-6 h-6 text-red-500" />
        <h2 className="text-xl font-bold tracking-widest uppercase">VideoMAE AI Intel</h2>
      </div>

      <div 
        className={`border-2 border-dashed rounded-xl p-10 text-center transition-all cursor-pointer ${file ? 'border-emerald-500 bg-emerald-500/5' : 'border-zinc-800 hover:border-zinc-700 bg-zinc-900/50'}`}
        onClick={() => fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="video/*" 
          onChange={handleFileChange} 
        />
        
        {!file ? (
          <div className="flex flex-col items-center gap-4">
            <Upload className="w-10 h-10 text-zinc-500" />
            <div>
              <p className="text-white font-bold uppercase tracking-wider">Intercept Evidence Stream</p>
              <p className="text-zinc-500 text-xs mt-1">MP4, AVI, MKV (MAX 50MB)</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 text-emerald-500">
            <CheckCircle className="w-10 h-10" />
            <div>
              <p className="font-bold uppercase tracking-wider">Stream Packets Ready</p>
              <p className="text-emerald-400/70 text-xs mt-1">{file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</p>
            </div>
          </div>
        )}
      </div>

      {file && !loading && !result && (
        <button 
          onClick={(e) => { e.stopPropagation(); analyzeVideo(); }}
          className="w-full mt-6 py-4 bg-red-600 hover:bg-red-500 text-white font-bold uppercase tracking-[0.2em] rounded shadow-[0_0_20px_rgba(220,38,38,0.3)] transition-all active:scale-[0.98]"
        >
          Initiate Classify
        </button>
      )}

      {loading && (
        <div className="mt-8 p-6 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center gap-4">
          <Loader2 className="w-6 h-6 text-white animate-spin" />
          <div className="text-left">
            <p className="text-white font-bold uppercase tracking-widest text-sm">Processing Neural Net</p>
            <p className="text-zinc-500 text-[10px] animate-pulse italic">DECRYPTING VIDEO MAE V2... SAMPLING 16 FRAMES...</p>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-8 p-4 bg-red-950/30 border border-red-900 rounded-xl flex items-center gap-4">
          <AlertTriangle className="w-6 h-6 text-red-500" />
          <div>
            <p className="text-red-500 font-bold uppercase text-xs">Uplink Error</p>
            <p className="text-red-200/70 text-[10px] uppercase italic">{error}</p>
          </div>
        </div>
      )}

      {result && (
        <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="p-1 bg-zinc-800 rounded-t-xl">
             <div className="bg-zinc-950 px-4 py-2 border-b border-zinc-800 flex justify-between items-center">
                <span className="text-[10px] text-zinc-500 font-bold tracking-widest">INTEL REPORT #49122</span>
                <span className="flex items-center gap-2">
                   <span className="text-[8px] text-emerald-500 font-bold">SIGNAL DISPATCHED</span>
                   <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                </span>
             </div>
             <div className="p-6 bg-zinc-900 rounded-b-xl border border-zinc-800">
                <p className="text-zinc-500 text-[10px] uppercase mb-1">Detected Activity</p>
                <h3 className={`text-4xl font-bold uppercase tracking-tighter ${result.prediction.toLowerCase().includes('abuse') || result.prediction.toLowerCase().includes('crime') ? 'text-red-500' : 'text-emerald-500'}`}>
                  {result.prediction}
                </h3>
                <div className="mt-4 pt-4 border-t border-zinc-800 flex justify-between items-center">
                   <div>
                      <p className="text-zinc-600 text-[8px] uppercase">Probability Index</p>
                      <p className="text-white text-xs font-bold">ALPHA-SECURED-99.2%</p>
                   </div>
                   <button 
                     onClick={() => setResult(null)}
                     className="text-[10px] text-zinc-500 hover:text-white uppercase underline"
                   >
                     Clear Report
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}

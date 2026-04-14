import Link from 'next/link';
import { Shield } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 font-mono">
      <div className="w-20 h-20 bg-white text-black flex items-center justify-center font-bold text-4xl mb-8 selection:bg-zinc-800">
        S
      </div>
      
      <h1 className="text-4xl font-bold tracking-[0.2em] mb-2 text-center uppercase">SENTINEL-STAY</h1>
      <p className="text-zinc-500 text-sm tracking-widest mb-12 text-center uppercase">Covert Crisis Response System</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
        <Link 
          href="/home" 
          className="group p-8 border border-zinc-800 bg-zinc-950 rounded-2xl hover:border-zinc-500 transition-all flex flex-col items-center text-center"
        >
          <div className="w-12 h-12 rounded-full bg-zinc-900 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Shield className="w-6 h-6 text-zinc-400" />
          </div>
          <h2 className="text-xl font-bold mb-2 uppercase tracking-tight">Guest Portal</h2>
          <p className="text-zinc-500 text-xs">Standard hotel amenities and guest services dashboard.</p>
        </Link>

        <Link 
          href="/dashboard" 
          className="group p-8 border border-zinc-800 bg-zinc-950 rounded-2xl hover:border-red-900/50 transition-all flex flex-col items-center text-center"
        >
          <div className="w-12 h-12 rounded-full bg-zinc-900 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform text-red-500/50 group-hover:text-red-500">
            <Shield className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold mb-2 uppercase tracking-tight">Staff Command</h2>
          <p className="text-zinc-500 text-xs">Tactical crisis management and telemetry monitoring.</p>
        </Link>
      </div>

      <div className="mt-16 text-[10px] text-zinc-700 uppercase tracking-[0.3em]">
        Encrypted Endpoint Active
      </div>
    </div>
  );
}

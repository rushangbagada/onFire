"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid credentials. Access denied.");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setError("System authentication error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6 font-mono">
      <div className="w-full max-w-md p-8 border border-zinc-900 bg-zinc-950 rounded-2xl shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-white text-black flex items-center justify-center font-bold text-3xl mb-4">S</div>
          <h1 className="text-xl font-bold tracking-widest uppercase">System Login</h1>
          <p className="text-zinc-500 text-[10px] mt-1 uppercase tracking-widest">Grand Sentinel Gateway</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-[10px] uppercase text-zinc-500 mb-2 font-bold tracking-widest">Protocol Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black border border-zinc-800 p-4 rounded-xl outline-none focus:border-zinc-500 transition-colors text-sm"
              placeholder="operator@sentinel.com"
              required
            />
          </div>
          
          <div>
            <label className="block text-[10px] uppercase text-zinc-500 mb-2 font-bold tracking-widest">Access Key</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black border border-zinc-800 p-4 rounded-xl outline-none focus:border-zinc-500 transition-colors text-sm"
              placeholder="••••••••"
              required
            />
          </div>

          {error && <div className="p-3 bg-red-900/20 border border-red-900/50 text-red-500 text-xs uppercase text-center font-bold">{error}</div>}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 bg-white text-black font-bold uppercase tracking-widest text-sm rounded-xl hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2"
          >
            {loading ? "Authenticating..." : <><Lock className="w-4 h-4"/> Establish Session</>}
          </button>
        </form>

        <div className="mt-8 text-center">
            <p className="text-[10px] text-zinc-600 uppercase tracking-widest">Unauthorized access is monitored and logged</p>
        </div>
      </div>
    </div>
  );
}

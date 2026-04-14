"use client";
import { CovertTrigger } from "@/components/CovertTrigger";
import { Cloud, Coffee, Calendar, MapPin } from "lucide-react";
import Link from "next/link";

export default function GuestHome() {
  const roomNumber = "705"; // Mocked for demo
  const guestId = "GUEST_SMITH_705";

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 pb-20">
      <div className="bg-white shadow-sm p-6 rounded-b-3xl">
        <div className="flex justify-between items-center mb-6">
          <CovertTrigger roomNumber={roomNumber} guestId={guestId}>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-zinc-900 flex items-center justify-center text-white font-serif font-bold">
                S
              </div>
              <h1 className="font-serif font-bold text-xl tracking-wide">SENTINEL</h1>
            </div>
          </CovertTrigger>
          <div className="text-sm font-medium bg-zinc-100 px-3 py-1 rounded-full">Room {roomNumber}</div>
        </div>

        <h2 className="text-3xl font-serif mb-2">Good morning, Mr. Smith.</h2>
        <div className="flex items-center gap-2 text-zinc-500 text-sm">
          <MapPin className="w-4 h-4" /> Grand Sentinel Palace
        </div>
      </div>

      <div className="p-6 space-y-6 mt-4">
        <div className="grid grid-cols-2 gap-4">
          <Link href="/room-service" className="p-4 bg-white rounded-2xl shadow-sm border border-zinc-100 flex flex-col items-center gap-3 active:scale-95 transition-transform">
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
              <Coffee className="w-6 h-6" />
            </div>
            <span className="font-medium">Dining</span>
          </Link>
          <Link href="/concierge" className="p-4 bg-white rounded-2xl shadow-sm border border-zinc-100 flex flex-col items-center gap-3 active:scale-95 transition-transform">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <Calendar className="w-6 h-6" />
            </div>
            <span className="font-medium">Services</span>
          </Link>
        </div>

        <div className="p-5 bg-zinc-900 rounded-3xl text-white flex justify-between items-center shadow-lg">
          <div>
            <div className="text-zinc-400 text-sm mb-1">Today's Weather</div>
            <div className="text-2xl font-light">72°F <span className="text-zinc-500 text-lg">Sunny</span></div>
          </div>
          <Cloud className="w-10 h-10 text-zinc-300" />
        </div>
      </div>
    </div>
  );
}

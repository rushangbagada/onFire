"use client";

interface FloorMapProps {
  floors: number;
  activeIncidents: { floor: number; zone: string; status: string }[];
  onFloorClick?: (floor: number) => void;
}

export function FloorMap({ floors, activeIncidents, onFloorClick }: FloorMapProps) {
  const getFloorStatus = (floor: number) => {
    const floorIncidents = activeIncidents.filter(i => i.floor === floor && i.status === "ACTIVE");
    if (floorIncidents.length > 0) return "critical";
    return "normal";
  };

  return (
    <div className="flex flex-col-reverse gap-2 p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
      {Array.from({ length: floors }).map((_, i) => {
        const floor = i + 1;
        const status = getFloorStatus(floor);
        return (
          <div 
            key={floor}
            onClick={() => onFloorClick?.(floor)}
            className={`
              relative h-12 flex items-center px-4 cursor-pointer rounded border transition-all
              ${status === "critical" 
                ? "bg-red-950/40 border-red-900/50 text-red-500" 
                : "bg-zinc-900/50 border-zinc-800/50 text-zinc-500 hover:bg-zinc-800"}
            `}
          >
            <div className="font-bold tracking-widest text-sm w-20">FLOOR {floor}</div>
            
            <div className="flex gap-4 ml-8">
              {['A', 'B'].map(zone => {
                const isZoneActive = activeIncidents.some(inc => inc.floor === floor && inc.zone === zone && inc.status === "ACTIVE");
                return (
                  <div key={zone} className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isZoneActive ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)] animate-pulse' : 'bg-zinc-700'}`} />
                    <span className="text-xs uppercase opacity-80">Zone {zone}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

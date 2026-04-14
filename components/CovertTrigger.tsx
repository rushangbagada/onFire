"use client";
import { useRef } from "react";
import { transmitPulse } from "@/lib/beacon";

export function CovertTrigger({ children, roomNumber, guestId }: { children: React.ReactNode, roomNumber: string, guestId: string }) {
  const tapCount = useRef(0);
  const resetTimer = useRef<NodeJS.Timeout | null>(null);

  const handleTap = () => {
    tapCount.current += 1;

    if (resetTimer.current) clearTimeout(resetTimer.current);

    if (tapCount.current >= 3) {
      // Fire covertly
      transmitPulse({
        r: roomNumber,
        g: guestId,
        m: "APP_TAP",
        t: Date.now()
      });
      tapCount.current = 0; // Reset after trigger
    } else {
      resetTimer.current = setTimeout(() => {
        tapCount.current = 0;
      }, 1500); // 1.5s window
    }
  };

  return (
    <div onClick={handleTap} className="select-none cursor-pointer" style={{ WebkitTapHighlightColor: 'transparent' }}>
      {children}
    </div>
  );
}

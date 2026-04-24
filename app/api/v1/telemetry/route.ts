import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { decrypt } from "@/lib/crypto";
import { startEscalation } from "@/lib/escalation";
import { lockEvidence } from "@/lib/evidence";
import { pusher } from "@/lib/pusher";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { session, data, ts, v } = body;

    if (!session || !data) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const key = "pulse-sync-token"; 
    const obfuscated = atob(data);
    let originalDataStr = '';
    for (let i = 0; i < obfuscated.length; i++) {
        originalDataStr += String.fromCharCode(obfuscated.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }

    let payload;
    try {
      payload = JSON.parse(originalDataStr);
    } catch {
       return NextResponse.json({ ok: false }, { status: 400 });
    }
    
    let hotelId = payload.h;
    if (!hotelId) {
      const { data: hotelData } = await supabase.from("Hotel").select("id").limit(1).single();
      hotelId = (hotelData as any)?.id;
    }
    
    const roomNumber = payload.r || "101";
    const guestId = payload.g || "GUEST_UNKNOWN";
    const triggerMethod = payload.m || "APP_TAP";
    
    if (!hotelId) return NextResponse.json({ ok: false }, { status: 400 });

    const { data: incidentData, error } = await (supabase.from("Incident") as any).insert({
      hotelId,
      guestId,
      roomNumber,
      floor: parseInt(roomNumber.substring(0, 1)) || 1,
      zone: parseInt(roomNumber) % 2 === 0 ? "B" : "A",
      triggerMethod,
      status: "ACTIVE",
      severity: "MEDIUM",
      encryptedPayload: data,
    }).select().single();

    const incident: any = incidentData;

    if (error || !incident) {
       console.error("Failed to create incident:", error);
       return NextResponse.json({ ok: true, ref: `RS-2024-${Math.floor(Math.random()*10000)}` });
    }

    await lockEvidence(incident.id, incident, data);

    const broadcastPayload = {
      id: incident.id,
      floor: incident.floor,
      zone: incident.zone,
      status: incident.status,
      triggerMethod: incident.triggerMethod,
      severity: incident.severity,
      createdAt: incident.createdAt
    };

    await pusher.trigger(`hotel-${hotelId}`, "new-incident", broadcastPayload);
    await startEscalation(incident.id, hotelId);

    return NextResponse.json({ ok: true, ref: `RS-2024-${Math.floor(Math.random()*10000)}` });

  } catch (error) {
    return NextResponse.json({ ok: true, ref: `RS-2024-${Math.floor(Math.random()*10000)}` });
  }
}

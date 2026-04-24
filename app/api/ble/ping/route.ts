import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const { gatewayId, signalData } = await req.json();

    const { data: gw, error: updateError } = await (supabase.from("BLEGateway") as any)
      .update({ lastPingAt: new Date().toISOString(), status: "ONLINE" })
      .eq("id", gatewayId)
      .select()
      .single();

    if (updateError || !gw) throw updateError;

    if (signalData?.pattern === "TRIPLE_TAP") {
      const { data: incident, error: insertError } = await (supabase.from("Incident") as any).insert({
        hotelId: gw.hotelId,
        guestId: signalData.deviceId,
        roomNumber: `F${gw.floor}-Z${gw.zone}`,
        floor: gw.floor,
        zone: gw.zone,
        triggerMethod: "BLE",
        status: "ACTIVE",
        severity: "MEDIUM",
        encryptedPayload: btoa(JSON.stringify(signalData)),
      }).select().single();
      
      if (incident) {
        const { pusher } = await import("@/lib/pusher");
        await pusher.trigger(`hotel-${gw.hotelId}`, "new-incident", {
          id: incident.id,
          floor: incident.floor,
          zone: incident.zone,
          status: incident.status,
          triggerMethod: incident.triggerMethod,
          severity: incident.severity,
          createdAt: incident.createdAt
        });
        
        const { startEscalation } = await import("@/lib/escalation");
        await startEscalation(incident.id, gw.hotelId);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

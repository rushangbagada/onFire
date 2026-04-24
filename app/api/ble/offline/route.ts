import { NextResponse } from "next/server";
import { sendSMS } from "@/lib/twilio";
import { getDispatchProtocol } from "@/lib/contacts";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { deviceId, hotelId, emergencyType, rawSignature } = body;

    // In a true offline scenario, this endpoint might be hit via a localized
    // GSM bridge directly bypassing the cloud if cloud is unreachable
    if (!deviceId) {
      return NextResponse.json({ ok: false, error: "Missing deviceId" }, { status: 400 });
    }

    // Determine the type (defaults to Medical / General)
    const protocol = getDispatchProtocol(emergencyType || "General");
    
    // We bypass the database entirely and directly send SMS
    for (const phone of protocol.phoneNumbers) {
      await sendSMS(
        phone, 
        `${protocol.customMessagePrefix} OFFLINE SENSOR TRIGGER. BLE Device ${deviceId} at Hotel ${hotelId || 'Unknown'} has reported a critical ${emergencyType || 'General'} emergency. Network may be degraded. DISPATCH IMMEDIATELY.`
      );
    }

    return NextResponse.json({ 
      ok: true, 
      mode: "OFFLINE_FALLBACK",
      dispatchedProtocol: protocol.primaryRole 
    });

  } catch (error) {
    console.error("Offline BLE Fallback error:", error);
    return NextResponse.json({ ok: false, error: "Internal Server Error" }, { status: 500 });
  }
}

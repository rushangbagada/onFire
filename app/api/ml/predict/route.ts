import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { lockEvidence } from "@/lib/evidence";
import { pusher } from "@/lib/pusher";
import { startEscalation } from "@/lib/escalation";

// Rule-based severity classifier
function calculateSeverity(transcript: string, threatScore: number): string {
  const text = transcript?.toLowerCase() || "";
  
  // Critical Keywords
  const criticalKeywords = [
    "heart attack", "unconscious", "not breathing", "fainted", 
    "bleeding profusely", "stroke", "gun", "shooting"
  ];
  if (threatScore >= 0.8 || criticalKeywords.some(kw => text.includes(kw))) {
    return "CRITICAL";
  }
  
  // High Keywords
  const highKeywords = ["help", "pain", "broken", "bleeding", "fall", "chest", "choking"];
  if (threatScore >= 0.5 || highKeywords.some(kw => text.includes(kw))) {
    return "HIGH";
  }
  
  // Medium Keywords
  const mediumKeywords = ["dizzy", "sick", "nausea", "headache"];
  if (threatScore >= 0.3 || mediumKeywords.some(kw => text.includes(kw))) {
    return "MEDIUM";
  }

  return "LOW";
}

// Classifier for the incident type
function classifyIncident(transcript: string): string {
  // Hardcoded to Assumed Medical for now until fine-tuned HF model is ready
  return "Medical"; 
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { audioTranscript, videoThreatScore, hotelId, roomNumber } = body;

    let activeHotelId = hotelId;
    if (!activeHotelId || activeHotelId === "DEMO-HOTEL-ID") {
      const { data: hotel } = await supabase.from("Hotel").select("id").limit(1).single();
      if (hotel?.id) {
        activeHotelId = hotel.id;
      }
    }

    if (!activeHotelId || !roomNumber) {
      return NextResponse.json(
        { ok: false, error: "Missing required fields: hotelId, roomNumber" }, 
        { status: 400 }
      );
    }

    // 1. Run local classifier
    const type = classifyIncident(audioTranscript || "");
    const severity = calculateSeverity(audioTranscript || "", videoThreatScore || 0);

    // 2. Prepare payload for evidence locking & database
    const bridgePayload = {
      m: 'ML_FUSION',
      type,
      severity,
      rawTranscript: audioTranscript,
      videoScore: videoThreatScore 
    };

    // Encrypt payload (using the same XOR cipher as existing telemetry)
    const key = "pulse-sync-token"; 
    let originalDataStr = JSON.stringify(bridgePayload);
    let obfuscated = '';
    for (let i = 0; i < originalDataStr.length; i++) {
        obfuscated += String.fromCharCode(originalDataStr.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }
    const encryptedPayload = btoa(obfuscated);

    // 3. Insert new incident into Supabase
    const { data, error } = await supabase.from("Incident").insert({
      hotelId: activeHotelId,
      roomNumber,
      floor: parseInt(roomNumber.substring(0, 1)) || 1,
      zone: parseInt(roomNumber) % 2 === 0 ? "B" : "A",
      triggerMethod: "ML_FUSION",
      status: "ACTIVE",
      severity: severity,
      encryptedPayload: encryptedPayload,
    }).select().single();

    const incident: any = data;

    if (error || !incident) {
      console.error("Failed to create incident from ML pipeline:", error);
      return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
    }

    // 4. Lock evidence
    await lockEvidence(incident.id, incident, encryptedPayload);

    // 5. Broadcast new incident via Pusher 
    const broadcastPayload = {
      id: incident.id,
      floor: incident.floor,
      zone: incident.zone,
      status: incident.status,
      triggerMethod: incident.triggerMethod,
      severity: incident.severity,
      createdAt: incident.createdAt,
      type: type 
    };

    await pusher.trigger(`hotel-${hotelId}`, "new-incident", broadcastPayload);
    
    // 6. Escalate if necessary
    await startEscalation(incident.id, hotelId);

    // 7. Return to callers
    return NextResponse.json({ 
      ok: true, 
      incidentId: incident.id, 
      classification: { type, severity } 
    });

  } catch (e) {
    console.error("ML Bridge error:", e);
    return NextResponse.json({ ok: false, error: "Internal Server Error" }, { status: 500 });
  }
}

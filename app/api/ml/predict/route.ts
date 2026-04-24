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


export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log("[API] Incoming Prediction Request:", body);
    const { audioTranscript, videoThreatScore, hotelId, roomNumber, prediction } = body;
    let activeHotelId = hotelId;

    if (!activeHotelId || activeHotelId === "DEMO-HOTEL-ID") {
      const { data: hotelData } = await supabase.from("Hotel").select("id").limit(1).single();
      const hotel: any = hotelData;
      if (hotel?.id) {
        activeHotelId = hotel.id;
        console.log("[API] Resolved DEMO-HOTEL-ID to:", activeHotelId);
      }
    }

    if (!activeHotelId || !roomNumber) {
      console.error("[API] Validation Failed: Missing hotelId or roomNumber");
      return NextResponse.json(
        { ok: false, error: "Missing required fields: hotelId, roomNumber" }, 
        { status: 400 }
      );
    }

    // 1. Resolve incident type from AI prediction using mapping
    const aiLabel = prediction?.toLowerCase() || "";
    let type = "General";
    
    // Map VideoMAE / UCF-Crime labels to Sentinel Categories
    if (["abuse", "arrest", "assault", "fighting", "robbery", "shooting"].some(k => aiLabel.includes(k))) {
      type = "Assault";
    } else if (["arson", "explosion"].some(k => aiLabel.includes(k))) {
      type = "Fire";
    } else if (["roadaccidents"].some(k => aiLabel.includes(k))) {
      type = "Medical";
    } else if (prediction) {
      type = prediction; // Use the raw AI label if it's something else
    }
    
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

    // Parse floor and zone from roomNumber
    const floor = parseInt(roomNumber.substring(0, 1)) || 1;
    const numericRoom = parseInt(roomNumber.replace(/\D/g, "")) || 101;
    const zone = numericRoom % 2 === 0 ? "B" : "A";

    // 3. Insert new incident into Supabase
    const { data, error } = await (supabase.from("Incident") as any).insert({
      hotelId: activeHotelId,
      roomNumber,
      floor,
      zone,
      triggerMethod: "ML_FUSION",
      status: "ACTIVE",
      severity: severity,
      encryptedPayload: encryptedPayload,
    }).select().single();

    const incident: any = data;

    if (error || !incident) {
      console.error("[API] Database Insertion Failed:", error);
      return NextResponse.json({ ok: false, error: "Database error: " + error?.message }, { status: 500 });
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

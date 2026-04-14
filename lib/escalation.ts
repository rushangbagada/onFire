import { supabase } from "./supabase";
import { pusher } from "./pusher";
import { sendSMS } from "./twilio";
import { lockEvidence } from "./evidence";

const escalationTimers = new Map<string, NodeJS.Timeout[]>();

export function cancelEscalation(incidentId: string) {
  const timers = escalationTimers.get(incidentId);
  if (timers) {
    timers.forEach(clearTimeout);
    escalationTimers.delete(incidentId);
  }
}

export async function startEscalation(incidentId: string, hotelId: string) {
  const timers: NodeJS.Timeout[] = [];

  // T+30s: Escalate to HIGH
  timers.push(setTimeout(async () => {
    try {
      const { data: incident } = await supabase.from("Incident").select("*").eq("id", incidentId).single();
      if (incident?.status === "ACTIVE") {
        const { data: updated } = await supabase.from("Incident")
          .update({ severity: "HIGH", escalationLevel: 1 })
          .eq("id", incidentId)
          .select()
          .single();
          
        if (updated) {
          await pusher.trigger(`hotel-${hotelId}`, "incident-escalated", { ...updated, guestId: undefined });
        }
      }
    } catch (e) {
      console.error("Escalation T+30s error:", e);
    }
  }, 30 * 1000));

  // T+3min: Notify Security via SMS
  timers.push(setTimeout(async () => {
    try {
      const { data: incident } = await supabase.from("Incident").select("*").eq("id", incidentId).single();
      if (incident?.status === "ACTIVE" || !incident?.ackAt) {
        await supabase.from("Incident")
          .update({ escalationSentAt: new Date().toISOString(), escalationLevel: 2 })
          .eq("id", incidentId);
        
        const securityNumber = process.env.MANAGER_PHONE_NUMBER || "+15550000000";
        await sendSMS(securityNumber, `URGENT: Unacknowledged incident at Floor ${incident?.floor} Zone ${incident?.zone}. Reference: ${incident?.id.slice(-6)}`);
      }
    } catch (e) {
      console.error("Escalation T+3min error:", e);
    }
  }, 3 * 60 * 1000));

  // T+5min: Notify Manager via SMS
  timers.push(setTimeout(async () => {
    try {
      const { data: incident } = await supabase.from("Incident").select("*").eq("id", incidentId).single();
      if (incident?.status === "ACTIVE") {
        await supabase.from("Incident")
          .update({ severity: "CRITICAL", escalationLevel: 3 })
          .eq("id", incidentId);
        
        const managerNumber = process.env.MANAGER_PHONE_NUMBER || "+15550000000";
        await sendSMS(managerNumber, `CRITICAL: Incident unresolved 5 minutes. Immediate action required. Reference: ${incident?.id.slice(-6)}`);
        await pusher.trigger(`hotel-${hotelId}`, "incident-escalated", { id: incidentId, severity: "CRITICAL", escalationLevel: 3 });
      }
    } catch (e) {
      console.error("Escalation T+5min error:", e);
    }
  }, 5 * 60 * 1000));

  // T+10min: Re-lock evidence
  timers.push(setTimeout(async () => {
    try {
      const { data: incident } = await supabase.from("Incident").select("*").eq("id", incidentId).single();
      if (incident) {
        await lockEvidence(incidentId, incident, "T+10 DELAYED SNAPSHOT");
      }
    } catch (e) {
      console.error("Escalation T+10min error:", e);
    }
  }, 10 * 60 * 1000));

  escalationTimers.set(incidentId, timers);
}

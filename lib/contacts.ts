export type IncidentCategory = "Medical" | "Fire" | "Assault" | "Other" | "General";

export interface ContactProtocol {
  primaryRole: string;
  phoneNumbers: string[];
  customMessagePrefix: string;
}

// Fallback numbers for the router fallback
const FALLBACK_SECURITY = process.env.MANAGER_PHONE_NUMBER || "+15550000000";
const MANAGER = process.env.MANAGER_PHONE_NUMBER || "+15550000000"; 
// In a real database these would be queried, but we hardcode the router logic for the MVP

export function getDispatchProtocol(category: IncidentCategory | string): ContactProtocol {
  switch (category?.toLowerCase()) {
    case "medical":
      return {
        primaryRole: "Medical Responders",
        phoneNumbers: [process.env.MEDICAL_PHONE_NUMBER || FALLBACK_SECURITY],
        customMessagePrefix: "🚨 MEDICAL EMERGENCY:",
      };
    case "fire":
      return {
        primaryRole: "Fire Marshals & Evacuation Team",
        phoneNumbers: [
          process.env.FIRE_MARSHAL_PHONE_NUMBER || FALLBACK_SECURITY,
          MANAGER // Always page manager on fire
        ],
        customMessagePrefix: "🔥 FIRE DEPT DISPATCH:",
      };
    case "assault":
      return {
        primaryRole: "Security & Local Police",
        phoneNumbers: [
          process.env.SECURITY_LEAD_PHONE_NUMBER || FALLBACK_SECURITY,
          MANAGER
        ],
        customMessagePrefix: "⚠️ ASSAULT/VIOLENCE DETECTED:",
      };
    default:
      return {
        primaryRole: "General Security",
        phoneNumbers: [FALLBACK_SECURITY],
        customMessagePrefix: "🛡️ THREAT ALERT:",
      };
  }
}

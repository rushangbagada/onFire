import { supabase } from "./supabase";

export async function logAudit(
  actorId: string | null,
  actorName: string,
  action: string,
  targetId: string | null = null,
  targetType: string | null = null,
  metadata: Record<string, any> | null = null,
  ipAddress: string | null = null
) {
  try {
    await (supabase.from("AuditLog") as any).insert({
      actorId,
      actorName,
      action,
      targetId,
      targetType,
      metadata: metadata ? JSON.stringify(metadata) : null,
      ipAddress,
    });
  } catch (error) {
    console.error("Failed to write audit log", error);
  }
}

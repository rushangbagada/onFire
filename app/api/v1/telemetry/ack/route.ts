import { NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { supabase } from "@/lib/supabase";
import { hasRole } from "@/lib/rbac";
import { pusher } from "@/lib/pusher";
import { logAudit } from "@/lib/audit";
import { cancelEscalation } from "@/lib/escalation";

export async function POST(req: Request) {
  const session = await auth();
  if (!hasRole(session, ["SECURITY", "MANAGER", "ADMIN"])) {
    return new NextResponse("Unauthorized", { status: 403 });
  }

  const { incidentId } = await req.json();
  if (!incidentId) return new NextResponse("Missing incidentId", { status: 400 });

  const userId = session?.user?.id as string;
  const userName = session?.user?.name as string;

  try {
    const { data: updated, error } = await supabase.from("Incident")
      .update({
        status: "ACKNOWLEDGED",
        responderId: userId,
        ackAt: new Date().toISOString(),
      })
      .eq("id", incidentId)
      .select()
      .single();

    if (error || !updated) throw error;

    cancelEscalation(incidentId);

    await pusher.trigger(`hotel-${updated.hotelId}`, "incident-acked", {
      id: incidentId,
      status: "ACKNOWLEDGED",
      ackAt: updated.ackAt,
      responderId: userId
    });

    await logAudit(userId, userName, "ACK_INCIDENT", incidentId, "Incident");

    return NextResponse.json(updated);
  } catch (e) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}

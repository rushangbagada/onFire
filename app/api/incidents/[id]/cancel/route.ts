import { NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { supabase } from "@/lib/supabase";
import { hasRole } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";
import { cancelEscalation } from "@/lib/escalation";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!hasRole(session, ["MANAGER", "ADMIN"])) {
    return new NextResponse("Unauthorized", { status: 403 });
  }

  const { reason } = await req.json();
  if (!reason) return new NextResponse("Missing reason", { status: 400 });

  const userId = session?.user?.id as string;
  const userName = session?.user?.name as string;
  const incidentId = params.id;

  try {
    const { data: updated, error } = await supabase.from("Incident")
      .update({
        status: "CANCELLED",
        cancelledById: userId,
        resolvedAt: new Date().toISOString(),
      })
      .eq("id", incidentId)
      .select()
      .single();

    if (error || !updated) throw error;

    cancelEscalation(incidentId);
    await logAudit(userId, userName, "CANCEL_INCIDENT", incidentId, "Incident", { reason });

    return NextResponse.json(updated);
  } catch (e) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}

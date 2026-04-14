import { NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { supabase } from "@/lib/supabase";
import { canViewEvidence } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!canViewEvidence(session)) {
    return new NextResponse("Unauthorized", { status: 403 });
  }

  const incidentId = params.id;
  const userId = session?.user?.id as string;
  const userName = session?.user?.name as string;

  try {
    const { data: evidence, error } = await supabase.from("Evidence").select("*").eq("incidentId", incidentId);
    if (error) throw error;

    await logAudit(userId, userName, "VIEW_EVIDENCE", incidentId, "Evidences");

    return NextResponse.json(evidence);
  } catch (e) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}

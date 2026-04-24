import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { supabase } from "@/lib/supabase";
import { canViewGuestIdentity } from "@/lib/rbac";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const url = new URL(req.url);
  const status = url.searchParams.get("status");
  const floor = url.searchParams.get("floor");

  let query = supabase.from("Incident").select("*, responder:User(name)").eq("hotelId", (session.user as any).hotelId).order("createdAt", { ascending: false }).limit(50);

  if (status) query = query.eq("status", status);
  if (floor) query = query.eq("floor", parseInt(floor));

  try {
    const { data: incidentsData, error } = await query;
    if (error) throw error;
    const incidents: any[] = incidentsData || [];

    const hideIdentity = !canViewGuestIdentity(session);

    const safeIncidents = incidents.map(inc => {
      const mapped = { ...inc, responder: inc.responder ? { name: Array.isArray(inc.responder) ? inc.responder[0].name : inc.responder.name } : null };
      if (hideIdentity) {
        mapped.guestId = null;
      }
      return mapped;
    });

    return NextResponse.json(safeIncidents);
  } catch (e) {
    console.error(e);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

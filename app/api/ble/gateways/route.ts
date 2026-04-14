import { NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { supabase } from "@/lib/supabase";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const { data: gateways, error } = await supabase.from("BLEGateway").select("*").eq("hotelId", session.user.hotelId).order("floor", { ascending: true });
    if (error) throw error;
    return NextResponse.json(gateways);
  } catch (e) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}

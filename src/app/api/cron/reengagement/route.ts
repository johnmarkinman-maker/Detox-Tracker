import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { sendReengagementEmail } from "@/lib/email";
import { getDayNumber } from "@/lib/utils";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const { data: profiles } = await supabase.from("profiles").select("*");

  if (!profiles) return NextResponse.json({ sent: 0 });

  const today = new Date();
  let sent = 0;

  for (const profile of profiles) {
    const dayNumber = getDayNumber(profile.start_date);
    if (dayNumber > 30 || dayNumber < 3) continue;

    const twoDaysAgo = new Date(today);
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    const dateStr = twoDaysAgo.toISOString().split("T")[0];

    const { data: recentCheckins } = await supabase
      .from("checkins")
      .select("id")
      .eq("user_id", profile.id)
      .gte("date", dateStr);

    if (!recentCheckins || recentCheckins.length === 0) {
      await sendReengagementEmail(profile.email, profile.display_name, dayNumber);
      sent++;
    }
  }

  return NextResponse.json({ sent });
}

import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { sendReminderEmail } from "@/lib/email";
import { getDayNumber } from "@/lib/utils";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const currentHour = new Date().getUTCHours();

  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .eq("reminder_time", currentHour);

  if (!profiles || profiles.length === 0) {
    return NextResponse.json({ sent: 0 });
  }

  const today = new Date().toISOString().split("T")[0];
  let sent = 0;

  for (const profile of profiles) {
    const dayNumber = getDayNumber(profile.start_date);
    if (dayNumber > 30) continue;

    const { data: existing } = await supabase
      .from("checkins")
      .select("id")
      .eq("user_id", profile.id)
      .eq("date", today)
      .single();

    if (!existing) {
      await sendReminderEmail(profile.email, profile.display_name, dayNumber);
      sent++;
    }
  }

  return NextResponse.json({ sent });
}

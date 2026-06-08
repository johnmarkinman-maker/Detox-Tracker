import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { sendCompletionEmail } from "@/lib/email";
import { getDayNumber, getTotalScore, getMaxScore, getStreak } from "@/lib/utils";
import type { CheckIn } from "@/lib/utils";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const { data: profiles } = await supabase.from("profiles").select("*");

  if (!profiles) return NextResponse.json({ sent: 0 });

  let sent = 0;

  for (const profile of profiles) {
    const dayNumber = getDayNumber(profile.start_date);
    if (dayNumber !== 31) continue;

    const { data: checkins } = await supabase
      .from("checkins")
      .select("*")
      .eq("user_id", profile.id);

    const typedCheckins = (checkins ?? []) as CheckIn[];
    const totalScore = getTotalScore(typedCheckins);
    const maxScore = getMaxScore(30);
    const streak = getStreak(typedCheckins, profile.start_date);

    await sendCompletionEmail(
      profile.email,
      profile.display_name,
      totalScore,
      maxScore,
      streak,
      typedCheckins.length
    );
    sent++;
  }

  return NextResponse.json({ sent });
}

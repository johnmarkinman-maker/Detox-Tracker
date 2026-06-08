import { createClient } from "@/lib/supabase/server";
import { CheckinForm } from "@/components/checkin-form";
import { getDayNumber, getCurrentWeekTheme } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CheckinPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) return null;

  const today = new Date().toISOString().split("T")[0];
  const { data: existing } = await supabase
    .from("checkins")
    .select("*")
    .eq("user_id", user.id)
    .eq("date", today)
    .single();

  const dayNumber = getDayNumber(profile.start_date);
  const weekTheme = getCurrentWeekTheme(profile.start_date);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-sage-800">Check In</h1>
        <p className="text-sage-500 font-sans mt-1">
          Day {Math.min(dayNumber, 30)} — {weekTheme.name}
        </p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <CheckinForm
          existingCheckin={existing ?? undefined}
          date={today}
        />
      </div>
    </div>
  );
}

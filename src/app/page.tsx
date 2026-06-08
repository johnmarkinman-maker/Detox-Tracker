import { createClient } from "@/lib/supabase/server";
import { CalendarGrid } from "@/components/calendar-grid";
import { getDayNumber, getCurrentWeekTheme, getStreak, getTotalScore, getMaxScore } from "@/lib/utils";
import type { CheckIn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) return null;

  const { data: checkins } = await supabase
    .from("checkins")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: true });

  const typedCheckins = (checkins ?? []) as CheckIn[];
  const dayNumber = getDayNumber(profile.start_date);
  const weekTheme = getCurrentWeekTheme(profile.start_date);
  const streak = getStreak(typedCheckins, profile.start_date);
  const totalScore = getTotalScore(typedCheckins);
  const maxScore = getMaxScore(Math.min(dayNumber, 30));
  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-sage-800">The Reset</h1>
        <p className="text-sage-500 font-sans mt-1">Day {Math.min(dayNumber, 30)} of 30</p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="text-center mb-4">
          <p className="font-serif text-lg text-sage-700">Week {weekTheme.week}: {weekTheme.name}</p>
          <p className="text-sage-400 text-sm font-sans mt-1">{weekTheme.description}</p>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-3xl font-serif text-sage-700">{streak}</p>
            <p className="text-xs text-sage-400 font-sans">Streak</p>
          </div>
          <div>
            <p className="text-3xl font-serif text-sage-700">{percentage}%</p>
            <p className="text-xs text-sage-400 font-sans">Score</p>
          </div>
          <div>
            <p className="text-3xl font-serif text-sage-700">{typedCheckins.length}</p>
            <p className="text-xs text-sage-400 font-sans">Check-ins</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h2 className="font-serif text-xl text-sage-800 mb-4">Your 30 Days</h2>
        <CalendarGrid startDate={profile.start_date} checkins={typedCheckins} />
        <div className="flex items-center gap-4 mt-4 text-xs font-sans text-sage-400">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-sage-500" /> Perfect
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-sage-200" /> Good
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-warm-200" /> Partial
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-gray-100" /> Missed
          </div>
        </div>
      </div>
    </div>
  );
}

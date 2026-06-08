import { createClient } from "@/lib/supabase/server";
import {
  getDayNumber,
  getStreak,
  getTotalScore,
  getMaxScore,
  HABITS,
  getHabitScore,
} from "@/lib/utils";
import type { CheckIn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StatsPage() {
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
  const streak = getStreak(typedCheckins, profile.start_date);
  const totalScore = getTotalScore(typedCheckins);
  const maxScore = getMaxScore(Math.min(dayNumber, 30));
  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  const habitStats = HABITS.map((habit) => {
    const total = typedCheckins.reduce(
      (sum, c) => sum + getHabitScore(c[habit.key as keyof CheckIn] as "yes" | "partial" | "no"),
      0
    );
    const max = typedCheckins.length;
    const pct = max > 0 ? Math.round((total / max) * 100) : 0;
    return { ...habit, pct };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-sage-800">Progress</h1>
        <p className="text-sage-500 font-sans mt-1">Day {Math.min(dayNumber, 30)} of 30</p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="text-center mb-6">
          <p className="text-5xl font-serif text-sage-700">{percentage}%</p>
          <p className="text-sage-400 text-sm font-sans mt-1">Overall Score</p>
        </div>
        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="bg-sage-50 rounded-xl p-4">
            <p className="text-2xl font-serif text-sage-700">{streak}</p>
            <p className="text-xs text-sage-400 font-sans">Current Streak</p>
          </div>
          <div className="bg-sage-50 rounded-xl p-4">
            <p className="text-2xl font-serif text-sage-700">{typedCheckins.length}/30</p>
            <p className="text-xs text-sage-400 font-sans">Days Checked In</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm space-y-5">
        <h2 className="font-serif text-xl text-sage-800">By Habit</h2>
        {habitStats.map((habit) => (
          <div key={habit.key}>
            <div className="flex justify-between items-center mb-1">
              <span className="font-sans text-sage-700">
                {habit.icon} {habit.label}
              </span>
              <span className="text-sm text-sage-400 font-sans">{habit.pct}%</span>
            </div>
            <div className="h-3 bg-sage-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-sage-500 rounded-full transition-all duration-500"
                style={{ width: `${habit.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {dayNumber >= 30 && (
        <div className="bg-warm-50 rounded-2xl p-6 shadow-sm text-center">
          <p className="font-serif text-2xl text-sage-800 mb-2">You did it.</p>
          <p className="text-sage-500 font-sans">
            30 days. {typedCheckins.length} check-ins. {percentage}% score.
            Whatever comes next, you proved something to yourself.
          </p>
        </div>
      )}
    </div>
  );
}

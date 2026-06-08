export interface CheckIn {
  id: string;
  user_id: string;
  date: string;
  no_sugar: "yes" | "partial" | "no";
  no_alcohol: "yes" | "partial" | "no";
  moved_body: "yes" | "partial" | "no";
  slept_well: "yes" | "partial" | "no";
  journal_entry: string | null;
  created_at: string;
}

export interface UserProfile {
  id: string;
  email: string;
  display_name: string | null;
  start_date: string;
  reminder_time: number;
  timezone: string;
  created_at: string;
}

export const HABITS = [
  { key: "no_sugar", label: "No Sugar", icon: "🍬" },
  { key: "no_alcohol", label: "No Alcohol", icon: "🍷" },
  { key: "moved_body", label: "Moved Body", icon: "🏃" },
  { key: "slept_well", label: "Slept Well", icon: "😴" },
] as const;

export const WEEK_THEMES = [
  { week: 1, name: "Foundation", description: "Building the base. Every small win counts." },
  { week: 2, name: "Momentum", description: "You're finding your rhythm. Keep going." },
  { week: 3, name: "Resilience", description: "The hard part. You're stronger than the craving." },
  { week: 4, name: "Transformation", description: "Look how far you've come. Almost there." },
  { week: 5, name: "Completion", description: "The final stretch. You did this." },
];

export function getHabitScore(value: "yes" | "partial" | "no"): number {
  if (value === "yes") return 1;
  if (value === "partial") return 0.5;
  return 0;
}

export function getDayScore(checkin: CheckIn): number {
  return (
    getHabitScore(checkin.no_sugar) +
    getHabitScore(checkin.no_alcohol) +
    getHabitScore(checkin.moved_body) +
    getHabitScore(checkin.slept_well)
  );
}

export function getTotalScore(checkins: CheckIn[]): number {
  return checkins.reduce((sum, c) => sum + getDayScore(c), 0);
}

export function getMaxScore(days: number): number {
  return days * 4;
}

export function getStreak(checkins: CheckIn[], startDate: string): number {
  if (checkins.length === 0) return 0;

  const sorted = [...checkins].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 30; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - i);
    const dateStr = checkDate.toISOString().split("T")[0];

    if (dateStr < startDate) break;

    const dayCheckin = sorted.find((c) => c.date === dateStr);
    if (dayCheckin && getDayScore(dayCheckin) >= 2) {
      streak++;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }

  return streak;
}

export function getDayNumber(startDate: string): number {
  const start = new Date(startDate);
  const today = new Date();
  start.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

export function getCurrentWeekTheme(startDate: string) {
  const day = getDayNumber(startDate);
  const weekIndex = Math.min(Math.floor((day - 1) / 7), 4);
  return WEEK_THEMES[weekIndex];
}

export function getDateColor(checkin: CheckIn | undefined): string {
  if (!checkin) return "bg-gray-100";
  const score = getDayScore(checkin);
  if (score === 4) return "bg-sage-500 text-white";
  if (score >= 3) return "bg-sage-300";
  if (score >= 2) return "bg-sage-200";
  if (score >= 1) return "bg-warm-200";
  return "bg-warm-300";
}

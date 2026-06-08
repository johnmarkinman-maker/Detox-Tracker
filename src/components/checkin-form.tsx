"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { HABITS } from "@/lib/utils";

type HabitValue = "yes" | "partial" | "no";

interface CheckinFormProps {
  existingCheckin?: {
    no_sugar: HabitValue;
    no_alcohol: HabitValue;
    moved_body: HabitValue;
    slept_well: HabitValue;
    journal_entry: string | null;
  };
  date: string;
}

export function CheckinForm({ existingCheckin, date }: CheckinFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [habits, setHabits] = useState<Record<string, HabitValue>>({
    no_sugar: existingCheckin?.no_sugar ?? "no",
    no_alcohol: existingCheckin?.no_alcohol ?? "no",
    moved_body: existingCheckin?.moved_body ?? "no",
    slept_well: existingCheckin?.slept_well ?? "no",
  });
  const [journal, setJournal] = useState(existingCheckin?.journal_entry ?? "");

  const toggleValue = (current: HabitValue): HabitValue => {
    if (current === "no") return "yes";
    if (current === "yes") return "partial";
    return "no";
  };

  const getButtonStyle = (value: HabitValue) => {
    if (value === "yes") return "bg-sage-500 text-white border-sage-500";
    if (value === "partial") return "bg-sage-200 text-sage-800 border-sage-300";
    return "bg-white text-gray-400 border-gray-200";
  };

  const getLabel = (value: HabitValue) => {
    if (value === "yes") return "Yes";
    if (value === "partial") return "Partial";
    return "No";
  };

  async function handleSubmit() {
    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const payload = {
      user_id: user.id,
      date,
      no_sugar: habits.no_sugar,
      no_alcohol: habits.no_alcohol,
      moved_body: habits.moved_body,
      slept_well: habits.slept_well,
      journal_entry: journal || null,
    };

    await supabase
      .from("checkins")
      .upsert(payload, { onConflict: "user_id,date" });

    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {HABITS.map((habit) => (
        <div key={habit.key} className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{habit.icon}</span>
            <span className="font-serif text-lg text-sage-800">{habit.label}</span>
          </div>
          <button
            onClick={() =>
              setHabits((h) => ({ ...h, [habit.key]: toggleValue(h[habit.key]) }))
            }
            className={`px-4 py-2 rounded-full border-2 text-sm font-sans font-medium transition-all ${getButtonStyle(habits[habit.key])}`}
          >
            {getLabel(habits[habit.key])}
          </button>
        </div>
      ))}

      <div>
        <label className="block font-serif text-lg text-sage-800 mb-2">
          Journal
        </label>
        <textarea
          value={journal}
          onChange={(e) => setJournal(e.target.value)}
          placeholder="How are you feeling today? (optional)"
          rows={4}
          className="w-full rounded-xl border border-sage-200 p-4 text-sage-800 placeholder-sage-300 focus:outline-none focus:ring-2 focus:ring-sage-400 font-sans"
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={saving}
        className="w-full bg-sage-600 text-white py-4 rounded-xl font-serif text-lg hover:bg-sage-700 transition-colors disabled:opacity-50"
      >
        {saving ? "Saving..." : existingCheckin ? "Update Check-in" : "Save Check-in"}
      </button>
    </div>
  );
}

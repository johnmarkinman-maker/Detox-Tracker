import { createClient } from "@/lib/supabase/server";
import type { CheckIn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function JournalPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: checkins } = await supabase
    .from("checkins")
    .select("*")
    .eq("user_id", user.id)
    .not("journal_entry", "is", null)
    .order("date", { ascending: false });

  const entries = (checkins ?? []) as CheckIn[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-sage-800">Journal</h1>
        <p className="text-sage-500 font-sans mt-1">Your reflections along the way</p>
      </div>

      {entries.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
          <p className="text-sage-400 font-sans">No journal entries yet.</p>
          <p className="text-sage-300 text-sm font-sans mt-1">
            Add one during your next check-in.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => (
            <div key={entry.id} className="bg-white rounded-2xl p-6 shadow-sm">
              <p className="text-sm text-sage-400 font-sans mb-2">
                {new Date(entry.date).toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <p className="text-sage-700 font-sans leading-relaxed whitespace-pre-wrap">
                {entry.journal_entry}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

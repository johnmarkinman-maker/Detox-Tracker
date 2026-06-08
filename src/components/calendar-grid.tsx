"use client";

import { CheckIn, getDateColor } from "@/lib/utils";

interface CalendarGridProps {
  startDate: string;
  checkins: CheckIn[];
}

export function CalendarGrid({ startDate, checkins }: CalendarGridProps) {
  const start = new Date(startDate);
  const days = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    return date.toISOString().split("T")[0];
  });

  const checkinMap = new Map(checkins.map((c) => [c.date, c]));
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="grid grid-cols-7 gap-2">
      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
        <div key={i} className="text-center text-xs text-sage-400 font-sans">
          {d}
        </div>
      ))}
      {days.map((dateStr) => {
        const checkin = checkinMap.get(dateStr);
        const isToday = dateStr === today;
        const isFuture = dateStr > today;
        const dayNum = Math.floor(
          (new Date(dateStr).getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
        ) + 1;

        return (
          <div
            key={dateStr}
            className={`
              aspect-square rounded-lg flex items-center justify-center text-sm font-sans
              ${isFuture ? "bg-gray-50 text-gray-300" : getDateColor(checkin)}
              ${isToday ? "ring-2 ring-sage-600 ring-offset-1" : ""}
            `}
          >
            {dayNum}
          </div>
        );
      })}
    </div>
  );
}

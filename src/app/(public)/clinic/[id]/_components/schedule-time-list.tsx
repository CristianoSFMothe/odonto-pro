"use client";

import { Button } from "@/components/ui/button";
import type { SlotOption } from "@/lib/schedule-slots";
import { cn } from "@/lib/utils";

interface ScheduleTimeListProps {
  slots: SlotOption[];
  selectedTime: string;
  onSelectTime: (time: string) => void;
}

export function ScheduleTimeList({
  slots,
  selectedTime,
  onSelectTime,
}: ScheduleTimeListProps) {
  return (
    <div className="grid grid-cols-3 gap-2 md:grid-cols-5">
      {slots.map((slot) => (
        <Button
          onClick={() => slot.enabled && onSelectTime(slot.time)}
          type="button"
          variant="outline"
          key={slot.time}
          className={cn(
            "h-10 select-none",
            selectedTime === slot.time &&
              "border-2 border-emerald-500 text-primary",
            !slot.enabled && "cursor-not-allowed opacity-50",
          )}
          disabled={!slot.enabled}
        >
          {slot.time}
        </Button>
      ))}
    </div>
  );
}

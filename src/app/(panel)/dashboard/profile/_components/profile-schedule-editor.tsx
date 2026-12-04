"use client";

import { Plus, X } from "lucide-react";
import type { Control } from "react-hook-form";
import { useFieldArray, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  type ClinicProfileFormValues,
  WEEKDAY_NAMES,
} from "@/lib/clinic-profile-schema";
import { cn } from "@/lib/utils";

const MAX_INTERVALS_PER_DAY = 3;

interface ProfileScheduleEditorProps {
  control: Control<ClinicProfileFormValues>;
}

export function ProfileScheduleEditor({ control }: ProfileScheduleEditorProps) {
  return (
    <div className="divide-y divide-slate-100">
      {WEEKDAY_NAMES.map((label, weekday) => (
        <ScheduleDayRow
          key={label}
          control={control}
          weekday={weekday}
          label={label}
        />
      ))}
    </div>
  );
}

interface ScheduleDayRowProps {
  control: Control<ClinicProfileFormValues>;
  weekday: number;
  label: string;
}

function ScheduleDayRow({ control, weekday, label }: ScheduleDayRowProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `schedule.${weekday}.intervals`,
  });

  const enabled = useWatch({
    control,
    name: `schedule.${weekday}.enabled`,
  });

  return (
    <div className="flex flex-col gap-3 py-4 sm:flex-row sm:gap-6">
      <FormField
        control={control}
        name={`schedule.${weekday}.enabled`}
        render={({ field }) => (
          <FormItem className="flex w-40 shrink-0 items-center gap-3 space-y-0 pt-1">
            <FormControl>
              <button
                type="button"
                role="switch"
                aria-checked={field.value}
                aria-label={`${label} ${field.value ? "aberta" : "fechada"}`}
                onClick={() => {
                  const next = !field.value;
                  field.onChange(next);

                  if (next && fields.length === 0) {
                    append({ startTime: "08:00", endTime: "12:00" });
                  }
                }}
                className={cn(
                  "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                  field.value ? "bg-emerald-500" : "bg-slate-300",
                )}
              >
                <span
                  className={cn(
                    "absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform",
                    field.value ? "translate-x-4" : "translate-x-0",
                  )}
                />
              </button>
            </FormControl>
            <FormLabel className="font-medium">{label}</FormLabel>
          </FormItem>
        )}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {!enabled ? (
          <p className="pt-1 text-sm text-slate-400">Fechado</p>
        ) : (
          <>
            {fields.map((item, index) => (
              <div key={item.id} className="flex flex-wrap items-start gap-2">
                <FormField
                  control={control}
                  name={`schedule.${weekday}.intervals.${index}.startTime`}
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormControl>
                        <Input
                          type="time"
                          aria-label={`${label}, início do intervalo ${index + 1}`}
                          className="w-32"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <span className="pt-2 text-sm text-slate-500">até</span>

                <FormField
                  control={control}
                  name={`schedule.${weekday}.intervals.${index}.endTime`}
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormControl>
                        <Input
                          type="time"
                          aria-label={`${label}, fim do intervalo ${index + 1}`}
                          className="w-32"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remover intervalo"
                  disabled={fields.length <= 1}
                  onClick={() => remove(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}

            {fields.length < MAX_INTERVALS_PER_DAY && (
              <Button
                type="button"
                variant="link"
                className="h-auto self-start p-0 text-emerald-600"
                onClick={() => append({ startTime: "14:00", endTime: "18:00" })}
              >
                <Plus className="mr-1 h-4 w-4" />
                Adicionar intervalo
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

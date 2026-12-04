"use client";

import type { Control } from "react-hook-form";
import { useWatch } from "react-hook-form";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  BRAND_PRESETS,
  buildBrandStyle,
  DEFAULT_BRAND_COLOR,
  isTooLightForWhiteBackground,
  isValidHexColor,
} from "@/lib/brand-theme";
import type { ClinicProfileFormValues } from "@/lib/clinic-profile-schema";
import { cn } from "@/lib/utils";

interface ProfileBrandEditorProps {
  control: Control<ClinicProfileFormValues>;
}

export function ProfileBrandEditor({ control }: ProfileBrandEditorProps) {
  const current = useWatch({ control, name: "brandColor" });
  const previewColor = isValidHexColor(current) ? current : DEFAULT_BRAND_COLOR;

  return (
    <FormField
      control={control}
      name="brandColor"
      render={({ field }) => {
        const valid = isValidHexColor(field.value);

        return (
          <FormItem className="space-y-4">
            <div
              role="radiogroup"
              aria-label="Cores prontas"
              className="flex flex-wrap gap-3"
            >
              {BRAND_PRESETS.map((preset) => {
                const selected = field.value === preset.color;

                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={preset.name}
                    title={preset.name}
                    onClick={() => field.onChange(preset.color)}
                    className={cn(
                      "h-9 w-9 rounded-full border-2 transition",
                      selected
                        ? "border-slate-900 ring-2 ring-slate-300"
                        : "border-white shadow-sm",
                    )}
                    style={{ backgroundColor: preset.color }}
                  />
                );
              })}
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <div className="space-y-2">
                <FormLabel className="font-medium">Cor personalizada</FormLabel>
                <FormControl>
                  <Input
                    value={field.value}
                    onChange={(event) => field.onChange(event.target.value)}
                    onBlur={field.onBlur}
                    placeholder="#10b981"
                    maxLength={7}
                    className="w-32 font-mono"
                  />
                </FormControl>
              </div>

              <input
                type="color"
                aria-label="Escolher cor no seletor"
                value={valid ? field.value : DEFAULT_BRAND_COLOR}
                onChange={(event) => field.onChange(event.target.value)}
                className="h-10 w-12 cursor-pointer rounded border border-input bg-white p-1"
              />
            </div>

            {!valid && (
              <p className="text-sm text-red-600">
                Use o formato #rrggbb, por exemplo #10b981.
              </p>
            )}

            {valid && isTooLightForWhiteBackground(field.value) && (
              <p className="text-sm text-amber-700">
                Cor muito clara: textos coloridos sobre fundo branco podem ficar
                difíceis de ler.
              </p>
            )}

            <div
              style={buildBrandStyle(previewColor)}
              className="overflow-hidden rounded-lg border"
            >
              <div className="bg-brand px-4 py-3 text-sm font-semibold text-brand-foreground">
                Nome da clínica
              </div>
              <div className="flex flex-wrap items-center gap-3 bg-white p-4">
                <span className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground">
                  Realizar agendamento
                </span>
                <span className="text-sm font-medium text-brand">
                  Ver horários
                </span>
              </div>
            </div>

            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}

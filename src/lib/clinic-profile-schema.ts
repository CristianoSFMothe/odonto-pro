import { z } from "zod";

import { isValidHexColor } from "@/lib/brand-theme";
import { isValidTime, timeToMinutes } from "@/lib/schedule-slots";

const CNPJ_PATTERN = /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/;
const CEP_PATTERN = /^\d{5}-\d{3}$/;
const UF_PATTERN = /^[A-Z]{2}$/;

const MAX_INTERVALS_PER_DAY = 3;

const timeField = z.string().refine(isValidTime, "Horário inválido");

export const openingIntervalSchema = z.object({
  startTime: timeField,
  endTime: timeField,
});

export const openingDaySchema = z.object({
  weekday: z.number().int().min(0).max(6),
  enabled: z.boolean(),
  intervals: z
    .array(openingIntervalSchema)
    .max(MAX_INTERVALS_PER_DAY, "Use no máximo 3 intervalos por dia"),
});

export const clinicProfileSchema = z
  .object({
    name: z.string().trim().min(1, "O nome é obrigatório"),
    legalName: z.string().trim().max(150, "Razão social muito longa"),
    cnpj: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || CNPJ_PATTERN.test(value),
        "CNPJ inválido",
      ),
    responsibleCro: z.string().trim().max(30, "CRO muito longo"),
    contactEmail: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || z.email().safeParse(value).success,
        "E-mail inválido",
      ),
    phone: z.string().trim(),
    cep: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || CEP_PATTERN.test(value),
        "CEP inválido",
      ),
    address: z.string().trim().max(150, "Logradouro muito longo"),
    number: z.string().trim().max(20, "Número muito longo"),
    complement: z.string().trim().max(100, "Complemento muito longo"),
    neighborhood: z.string().trim().max(100, "Bairro muito longo"),
    city: z.string().trim().max(100, "Cidade muito longa"),
    state: z
      .string()
      .trim()
      .refine((value) => value === "" || UF_PATTERN.test(value), "UF inválida"),
    status: z.boolean(),
    brandColor: z
      .string()
      .trim()
      .refine(isValidHexColor, "Use uma cor no formato #rrggbb"),
    timeZone: z.string().min(1, "O fuso horário é obrigatório"),
    schedule: z.array(openingDaySchema).length(7),
  })
  .superRefine((data, ctx) => {
    data.schedule.forEach((day, dayIndex) => {
      if (!day.enabled) {
        return;
      }

      const intervals = day.intervals.filter(
        (interval) =>
          isValidTime(interval.startTime) && isValidTime(interval.endTime),
      );

      intervals.forEach((interval) => {
        const index = day.intervals.indexOf(interval);

        if (
          timeToMinutes(interval.startTime) >= timeToMinutes(interval.endTime)
        ) {
          ctx.addIssue({
            code: "custom",
            message: "O fim deve ser depois do início",
            path: ["schedule", dayIndex, "intervals", index, "endTime"],
          });
        }
      });

      const ordered = [...intervals].sort(
        (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime),
      );

      for (let i = 1; i < ordered.length; i++) {
        const previous = ordered[i - 1];
        const current = ordered[i];

        if (
          timeToMinutes(current.startTime) < timeToMinutes(previous.endTime)
        ) {
          ctx.addIssue({
            code: "custom",
            message: "Os intervalos do mesmo dia não podem se sobrepor",
            path: [
              "schedule",
              dayIndex,
              "intervals",
              day.intervals.indexOf(current),
              "startTime",
            ],
          });
        }
      }
    });
  });

export type ClinicProfileFormValues = z.infer<typeof clinicProfileSchema>;

export const WEEKDAY_NAMES = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
] as const;
